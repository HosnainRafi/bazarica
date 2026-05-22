"use client";

import {
  BellRing,
  Check,
  CheckCheck,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  useGetVendorNotificationsQuery,
  useMarkAllVendorNotificationsSeenMutation,
  useMarkVendorNotificationSeenMutation,
} from "../../../../../../redux/slices/notificationApi/notificationApi";

const formatDateTime = (value) => {
  if (!value) {
    return "Just now";
  }

  return new Date(value).toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function VendorNotificationsPage() {
  const { data: session } = useSession();
  const vendorId = session?.user?.id;

  const { data, isLoading, isFetching, refetch } =
    useGetVendorNotificationsQuery(
      { vendorId, limit: 50 },
      { skip: !vendorId },
    );
  const [markNotificationSeen, { isLoading: isMarkingOne }] =
    useMarkVendorNotificationSeenMutation();
  const [markAllNotificationsSeen, { isLoading: isMarkingAll }] =
    useMarkAllVendorNotificationsSeenMutation();

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  if (!vendorId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-600 font-medium">
          Please log in as a seller to view notifications.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-500">
                Seller Inbox
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-900">
                Notifications
              </h1>
              <p className="mt-2 text-sm text-slate-500 max-w-2xl">
                Important account events are stored here so free delivery
                changes do not disappear after you leave the page.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl bg-red-50 text-red-600 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-red-400">
                  Unread
                </p>
                <p className="text-2xl font-bold">{unreadCount}</p>
              </div>

              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => markAllNotificationsSeen(vendorId)}
                disabled={unreadCount === 0 || isMarkingAll}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isMarkingAll ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCheck className="h-4 w-4" />
                )}
                Mark all as read
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center text-slate-500">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Inbox className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              No notifications yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              When your shop needs attention, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => {
              const isUnread = !notification.seen;

              return (
                <div
                  key={notification._id}
                  className={`rounded-3xl border bg-white p-5 shadow-sm transition-colors ${
                    isUnread
                      ? "border-red-200 ring-1 ring-red-100"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex gap-4">
                      <div
                        className={`mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          isUnread
                            ? "bg-red-50 text-red-600"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Truck className="h-5 w-5" />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold text-slate-900">
                            {notification.title}
                          </h2>
                          {isUnread && (
                            <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-600">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <BellRing className="h-3.5 w-3.5" />
                            {formatDateTime(notification.createdAt)}
                          </span>
                          {notification.metadata?.affectedProductCount ? (
                            <span>
                              {notification.metadata.affectedProductCount}{" "}
                              product
                              {notification.metadata.affectedProductCount > 1
                                ? "s"
                                : ""}{" "}
                              affected
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 md:justify-end">
                      <Link
                        href="/sellerDashboard/vendor/my-product"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        Review products
                      </Link>

                      {isUnread ? (
                        <button
                          type="button"
                          onClick={() => markNotificationSeen(notification._id)}
                          disabled={isMarkingOne}
                          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          <Check className="h-4 w-4" />
                          Mark as read
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500">
                          <Check className="h-4 w-4" />
                          Read
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
