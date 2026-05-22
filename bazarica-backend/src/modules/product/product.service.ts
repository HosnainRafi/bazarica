import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { insertVendorNotification } from "../notification/notification.service.js";
import * as orderService from "../order/order.service.js";
import { FlashSaleRequest, Product } from "./product.interface.js";

const db = client.db("Bazarica");

const SEARCH_FIELDS = [
  { field: "name", phraseWeight: 120, tokenWeight: 40 },
  { field: "brand", phraseWeight: 85, tokenWeight: 28 },
  { field: "category", phraseWeight: 75, tokenWeight: 24 },
  { field: "description", phraseWeight: 45, tokenWeight: 12 },
  { field: "model", phraseWeight: 35, tokenWeight: 10 },
  { field: "vendorName", phraseWeight: 25, tokenWeight: 8 },
];

const DEFAULT_FUZZY_RESULT_COUNT = 24;
const MAX_SEARCH_RESULT_LIMIT = 60;
const MIN_FUZZY_QUERY_LENGTH = 4;
const MIN_FUZZY_TOKEN_LENGTH = 2;

export const FREE_DELIVERY_MIN_BALANCE = 1000;
export const FREE_DELIVERY_LOW_BALANCE_MESSAGE =
  "Free delivery was turned off automatically because your withdrawable balance fell below ৳1000.";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normaliseSearchValue = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const splitSearchTokens = (value: string) =>
  Array.from(
    new Set(
      normaliseSearchValue(value)
        .split(" ")
        .map((token) => token.trim())
        .filter((token) => token.length >= MIN_FUZZY_TOKEN_LENGTH),
    ),
  );

const getSafeSearchLimit = (limit?: number) => {
  if (!Number.isFinite(limit) || !limit || limit <= 0) {
    return undefined;
  }

  return Math.min(limit, MAX_SEARCH_RESULT_LIMIT);
};

const getTokenSimilarityThreshold = (token: string) => {
  if (token.length <= 3) {
    return 1;
  }

  if (token.length <= 5) {
    return 0.72;
  }

  return 0.64;
};

const getLevenshteinDistance = (source: string, target: string) => {
  if (source === target) {
    return 0;
  }

  if (!source.length) {
    return target.length;
  }

  if (!target.length) {
    return source.length;
  }

  const previousRow = Array.from(
    { length: target.length + 1 },
    (_, index) => index,
  );

  for (let sourceIndex = 1; sourceIndex <= source.length; sourceIndex += 1) {
    let diagonal = previousRow[0];
    previousRow[0] = sourceIndex;

    for (let targetIndex = 1; targetIndex <= target.length; targetIndex += 1) {
      const nextDiagonal = previousRow[targetIndex];
      const substitutionCost =
        source[sourceIndex - 1] === target[targetIndex - 1] ? 0 : 1;

      previousRow[targetIndex] = Math.min(
        previousRow[targetIndex] + 1,
        previousRow[targetIndex - 1] + 1,
        diagonal + substitutionCost,
      );

      diagonal = nextDiagonal;
    }
  }

  return previousRow[target.length];
};

const getBestTokenSimilarity = (
  queryToken: string,
  candidateTokens: string[],
) => {
  let bestScore = 0;

  for (const candidateToken of candidateTokens) {
    if (candidateToken === queryToken) {
      return 1;
    }

    if (
      candidateToken.includes(queryToken) ||
      queryToken.includes(candidateToken)
    ) {
      bestScore = Math.max(bestScore, 0.92);
      continue;
    }

    const maxLength = Math.max(candidateToken.length, queryToken.length);
    if (!maxLength) {
      continue;
    }

    const distance = getLevenshteinDistance(queryToken, candidateToken);
    const similarity = 1 - distance / maxLength;
    bestScore = Math.max(bestScore, similarity);
  }

  return bestScore;
};

const getProductFieldValue = (product: Product, field: string) => {
  const value = product[field as keyof Product];
  return typeof value === "string" ? value : "";
};

const getProductIdKey = (product: Product) => product._id?.toString() ?? "";

const scoreProductAgainstSearch = (product: Product, search: string) => {
  const normalisedSearch = normaliseSearchValue(search);
  const queryTokens = splitSearchTokens(search);

  if (!normalisedSearch || !queryTokens.length) {
    return 0;
  }

  return SEARCH_FIELDS.reduce(
    (totalScore, { field, phraseWeight, tokenWeight }) => {
      const fieldValue = normaliseSearchValue(
        getProductFieldValue(product, field),
      );
      if (!fieldValue) {
        return totalScore;
      }

      let fieldScore = 0;
      if (fieldValue.includes(normalisedSearch)) {
        fieldScore += phraseWeight;
      }

      const candidateTokens = splitSearchTokens(fieldValue);
      for (const queryToken of queryTokens) {
        const bestSimilarity = getBestTokenSimilarity(
          queryToken,
          candidateTokens,
        );
        if (bestSimilarity >= getTokenSimilarityThreshold(queryToken)) {
          fieldScore += Math.round(tokenWeight * bestSimilarity);
        }
      }

      return totalScore + fieldScore;
    },
    0,
  );
};

const buildFuzzyCandidateMatch = (
  baseMatch: Record<string, any>,
  search: string,
) => {
  const searchTokens = splitSearchTokens(search);
  const searchFragments = Array.from(
    new Set(
      searchTokens.flatMap((token) => {
        if (token.length < MIN_FUZZY_TOKEN_LENGTH) {
          return [];
        }

        const fragmentLength = Math.min(3, token.length);
        return [
          token.slice(0, fragmentLength),
          token.slice(-fragmentLength),
          token.length > 4 ? token.slice(1, 1 + fragmentLength) : "",
        ]
          .map((fragment) => fragment.trim())
          .filter((fragment) => fragment.length >= MIN_FUZZY_TOKEN_LENGTH)
          .map(escapeRegex);
      }),
    ),
  );

  if (!searchFragments.length) {
    return baseMatch;
  }

  return {
    ...baseMatch,
    $or: searchFragments.flatMap((fragment) =>
      SEARCH_FIELDS.map(({ field }) => ({
        [field]: { $regex: fragment, $options: "i" },
      })),
    ),
  };
};

const getFuzzySearchResults = async (
  baseMatch: Record<string, any>,
  search: string,
  exactResults: Product[],
  limit?: number,
) => {
  const desiredCount = limit ?? DEFAULT_FUZZY_RESULT_COUNT;
  if (
    search.trim().length < MIN_FUZZY_QUERY_LENGTH ||
    exactResults.length >= desiredCount
  ) {
    return exactResults;
  }

  const candidateMatch = buildFuzzyCandidateMatch(baseMatch, search);
  const seenIds = new Set(
    exactResults.map((product) => getProductIdKey(product)),
  );
  const candidateLimit = Math.max(desiredCount * 20, 200);

  const fuzzyCandidates = await productCollection
    .find(candidateMatch)
    .sort({ createdAt: -1 })
    .limit(candidateLimit)
    .toArray();

  const fuzzyResults = fuzzyCandidates
    .map((product) => ({
      product,
      score: scoreProductAgainstSearch(product, search),
    }))
    .filter(
      ({ product, score }) =>
        score > 0 && !seenIds.has(getProductIdKey(product)),
    )
    .sort(
      (left, right) =>
        right.score - left.score ||
        new Date(right.product.createdAt).getTime() -
          new Date(left.product.createdAt).getTime(),
    )
    .slice(0, Math.max(desiredCount - exactResults.length, 0))
    .map(({ product }) => product);

  return [...exactResults, ...fuzzyResults];
};

const buildSearchPipeline = (
  baseMatch: Record<string, any>,
  search: string,
) => {
  const trimmedSearch = search.trim();

  if (!trimmedSearch) {
    return null;
  }

  const exactPhrase = escapeRegex(trimmedSearch);
  const searchTokens = Array.from(
    new Set(
      trimmedSearch
        .split(/\s+/)
        .map((token) => token.trim())
        .filter(Boolean)
        .map(escapeRegex),
    ),
  );

  const searchScoreExpressions = [
    ...SEARCH_FIELDS.map(({ field, phraseWeight }) => ({
      $cond: [
        {
          $regexMatch: {
            input: { $ifNull: [`$${field}`, ""] },
            regex: exactPhrase,
            options: "i",
          },
        },
        phraseWeight,
        0,
      ],
    })),
    ...searchTokens.flatMap((token) =>
      SEARCH_FIELDS.map(({ field, tokenWeight }) => ({
        $cond: [
          {
            $regexMatch: {
              input: { $ifNull: [`$${field}`, ""] },
              regex: token,
              options: "i",
            },
          },
          tokenWeight,
          0,
        ],
      })),
    ),
  ];

  return [
    { $match: baseMatch },
    {
      $addFields: {
        searchScore: {
          $add: searchScoreExpressions,
        },
      },
    },
    { $match: { searchScore: { $gt: 0 } } },
    { $sort: { searchScore: -1, createdAt: -1 } },
  ];
};

export const productCollection: Collection<Product> =
  db.collection("all-product");
export const flashsaleRequestCollection: Collection<FlashSaleRequest> =
  db.collection("flashsale-requests");

export const findAllApprovedProducts = async (
  filter: Record<string, any>,
  random: boolean,
  search?: string,
  limit?: number,
) => {
  const baseMatch: Record<string, any> = {
    ...filter,
    status: "approved",
    isHidden: { $ne: true },
  };
  const safeLimit = getSafeSearchLimit(limit);
  const searchPipeline = search ? buildSearchPipeline(baseMatch, search) : null;

  if (searchPipeline) {
    const normalisedSearch = search?.trim() ?? "";
    const exactResults = await productCollection
      .aggregate<Product>([
        ...searchPipeline,
        ...(safeLimit ? [{ $limit: safeLimit }] : []),
      ])
      .toArray();

    return getFuzzySearchResults(
      baseMatch,
      normalisedSearch,
      exactResults,
      safeLimit,
    );
  }

  if (random) {
    const randomProducts = await productCollection
      .aggregate([
        { $match: baseMatch },
        { $limit: 500 },
        { $sample: { size: safeLimit ?? 200 } },
      ])
      .toArray();

    return safeLimit ? randomProducts.slice(0, safeLimit) : randomProducts;
  }

  const cursor = productCollection.find(baseMatch).sort({ createdAt: -1 });

  if (safeLimit) {
    cursor.limit(safeLimit);
  }

  return cursor.toArray();
};

export const findAllProducts = async (filter: Record<string, any>) => {
  return productCollection.find(filter).sort({ createdAt: -1 }).toArray();
};

export const findProductById = async (id: string) => {
  return productCollection.findOne({ _id: new ObjectId(id) });
};

export const insertProduct = async (productData: Record<string, any>) => {
  return productCollection.insertOne(productData as any);
};

export const findSuggestedProducts = async (
  category: string,
  excludeId: string,
) => {
  return productCollection
    .find({
      category: { $regex: new RegExp(category, "i") },
      _id: { $ne: new ObjectId(excludeId) },
      status: "approved",
      isHidden: { $ne: true },
    })
    .limit(10)
    .toArray();
};

export const findFlashSaleProducts = async (limit: number) => {
  const now = new Date();
  return productCollection
    .find({
      status: "flashSale",
      isHidden: { $ne: true },
      "flashSale.endAt": { $gt: now },
    })
    .sort({ "flashSale.endAt": 1, flashSaleApprovedAt: -1 })
    .limit(limit)
    .toArray();
};

export const findRandomProducts = async (limit: number) => {
  return productCollection
    .aggregate([
      { $match: { status: "approved", isHidden: { $ne: true } } },
      { $sample: { size: limit } },
    ])
    .toArray();
};

export const deleteProductById = async (id: string) => {
  return productCollection.deleteOne({ _id: new ObjectId(id) });
};

export const findVendorProducts = async (vendorId: string) => {
  return productCollection.find({ vendorId }).toArray();
};

export const updateProductStatus = async (
  id: string,
  updateDoc: Record<string, any>,
) => {
  return productCollection.updateOne({ _id: new ObjectId(id) }, updateDoc);
};

export const updateProductFields = async (
  id: string,
  updateData: Record<string, any>,
) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...updateData, updatedAt: new Date() } },
  );
};

export const submitPendingUpdate = async (
  id: string,
  fields: Record<string, any>,
) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        pendingUpdate: {
          fields,
          requestedAt: new Date(),
          status: "pending",
          reviewedAt: null,
          rejectionReason: null,
        },
        updatedAt: new Date(),
      },
    },
  );
};

export const approvePendingUpdate = async (id: string) => {
  const product = await productCollection.findOne({ _id: new ObjectId(id) });
  if (
    !product ||
    !product.pendingUpdate ||
    product.pendingUpdate.status !== "pending"
  ) {
    return { matchedCount: 0, modifiedCount: 0 };
  }

  const { fields } = product.pendingUpdate;

  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...fields,
        "pendingUpdate.status": "approved",
        "pendingUpdate.reviewedAt": new Date(),
        updatedAt: new Date(),
      },
    },
  );
};

export const rejectPendingUpdate = async (id: string, reason?: string) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id), "pendingUpdate.status": "pending" },
    {
      $set: {
        "pendingUpdate.status": "rejected",
        "pendingUpdate.reviewedAt": new Date(),
        "pendingUpdate.rejectionReason": reason || null,
        updatedAt: new Date(),
      },
    },
  );
};

export const clearPendingUpdate = async (id: string) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { pendingUpdate: null, updatedAt: new Date() } },
  );
};

export const toggleVisibility = async (id: string, isHidden: boolean) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { isHidden, updatedAt: new Date() } },
  );
};

export const clearExpiredFlashSalesDB = async () => {
  const now = new Date();
  return productCollection.updateMany(
    { status: "flashSale", "flashSale.endAt": { $lte: now } },
    [
      { $set: { status: "approved", updatedAt: new Date() } },
      { $unset: ["flashSale", "flashSaleApprovedAt", "flashSaleRequestedAt"] },
    ],
  );
};

export const findProductsByIds = async (ids: string[]) => {
  const objectIds = ids
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  if (!objectIds.length) {
    return [] as Product[];
  }

  return productCollection.find({ _id: { $in: objectIds } }).toArray();
};

export const getVendorWalletWithFreeDelivery = async (vendorId: string) => {
  const sixDaysAgo = new Date();
  sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);

  const withdrawData = await orderService.withdrawRequestCollection
    .aggregate([
      { $match: { vendorId } },
      {
        $group: {
          _id: null,
          totalApproved: {
            $sum: {
              $cond: [{ $eq: ["$status", "approved"] }, "$requestAmount", 0],
            },
          },
          totalPending: {
            $sum: {
              $cond: [{ $eq: ["$status", "pending"] }, "$requestAmount", 0],
            },
          },
        },
      },
    ])
    .toArray();

  const paidAmount = withdrawData[0]?.totalApproved || 0;
  const pendingAmount = withdrawData[0]?.totalPending || 0;

  const walletSummary = await orderService.orderCollection
    .aggregate([
      { $unwind: "$shipments" },
      { $unwind: "$shipments.items" },
      {
        $match: {
          "shipments.items.vendorId": vendorId,
          "shipments.items.payoutStatus": { $exists: true },
        },
      },
      {
        $group: {
          _id: null,
          totalGross: {
            $sum: {
              $multiply: [
                "$shipments.items.price",
                "$shipments.items.quantity",
              ],
            },
          },
          withdrawableLimit: {
            $sum: {
              $cond: [
                { $lte: ["$shipments.items.deliveredAt", sixDaysAgo] },
                {
                  $multiply: [
                    {
                      $multiply: [
                        "$shipments.items.price",
                        "$shipments.items.quantity",
                      ],
                    },
                    0.86,
                  ],
                },
                0,
              ],
            },
          },
          upcoming: {
            $sum: {
              $cond: [
                { $gt: ["$shipments.items.deliveredAt", sixDaysAgo] },
                {
                  $multiply: [
                    {
                      $multiply: [
                        "$shipments.items.price",
                        "$shipments.items.quantity",
                      ],
                    },
                    0.86,
                  ],
                },
                0,
              ],
            },
          },
        },
      },
    ])
    .toArray();

  const subsidySummary = await orderService.orderCollection
    .aggregate([
      { $match: { "delivery.breakdown": { $exists: true } } },
      { $unwind: "$delivery.breakdown" },
      { $match: { "delivery.breakdown.vendorId": vendorId } },
      {
        $group: {
          _id: null,
          totalVendorSubsidy: {
            $sum: { $ifNull: ["$delivery.breakdown.vendorSubsidy", 0] },
          },
        },
      },
    ])
    .toArray();

  const result = walletSummary[0] || {
    totalGross: 0,
    withdrawableLimit: 0,
    upcoming: 0,
  };
  const totalFreeDeliverySubsidy = subsidySummary[0]?.totalVendorSubsidy || 0;
  const currentWithdrawable =
    result.withdrawableLimit -
    (paidAmount + pendingAmount + totalFreeDeliverySubsidy);

  return {
    totalGrossSales: Math.round(result.totalGross),
    totalPlatformCharge: Math.round(result.totalGross * 0.14),
    pendingInOrders: Math.round(result.upcoming),
    alreadyWithdrawn: Math.round(paidAmount),
    pendingWithdrawRequest: Math.round(pendingAmount),
    totalFreeDeliverySubsidy: Math.round(totalFreeDeliverySubsidy),
    withdrawableBalance: Math.max(0, Math.round(currentWithdrawable)),
    canUseFreeDelivery: currentWithdrawable >= FREE_DELIVERY_MIN_BALANCE,
  };
};

export const autoDisableVendorFreeDelivery = async (
  vendorId: string,
  reason: string = FREE_DELIVERY_LOW_BALANCE_MESSAGE,
) => {
  const sampleProduct = await productCollection.findOne(
    { vendorId },
    { projection: { vendorEmail: 1 } },
  );

  const result = await productCollection.updateMany(
    {
      vendorId,
      "freeDelivery.isActive": true,
    },
    {
      $set: {
        "freeDelivery.isActive": false,
        "freeDelivery.lastUpdatedBy": "system",
        "freeDelivery.lastAutoDisabledAt": new Date(),
        "freeDelivery.lastAutoDisabledReason": reason,
        updatedAt: new Date(),
      },
    },
  );

  if (result.modifiedCount > 0) {
    await insertVendorNotification({
      vendorId,
      vendorEmail: sampleProduct?.vendorEmail,
      type: "free_delivery_auto_disabled",
      title: "Free delivery turned off",
      message: reason,
      seen: false,
      createdAt: new Date(),
      metadata: {
        affectedProductCount: result.modifiedCount,
        reason,
      },
    });
  }

  return result;
};
