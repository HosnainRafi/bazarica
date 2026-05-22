"use client";

import Image from "next/image";
import { useGetMyQuestionsQuery } from "../../../../redux/slices/questionApi/questionApi";

export default function MyQuestionsPage() {

  const { data: questions = [], isLoading, error } = useGetMyQuestionsQuery();

  // ✅ console log
  console.log("My Questions Data:", questions);
  console.log("Loading:", isLoading);
  console.log("Error:", error);

  return (
    <div className="space-y-5">

      <h2 className="text-xl font-semibold">
        My Questions
      </h2>

      {questions.map((q) => (

        <div key={q._id} className="border rounded-xl p-4 bg-white">

          <div className="flex gap-4">

            <Image
              src={q.productImage?.[0]}
              width={70}
              height={70}
              alt="product"
              className="rounded-lg"
            />

            <div>

              <p className="font-semibold">
                {q.productName}
              </p>

              <p className="text-sm text-gray-700 mt-1">
                Q: {q.question}
              </p>

              {q.answer && (
                <p className="text-sm text-primary mt-2">
                  Seller: {q.answer}
                </p>
              )}

            </div>

          </div>

        </div>

      ))}

    </div>
  );
}