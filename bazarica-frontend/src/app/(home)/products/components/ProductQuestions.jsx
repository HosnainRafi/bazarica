"use client";

import {
  useGetProductQuestionsQuery,
  useReplyQuestionMutation,
} from "../../../../../redux/slices/questionApi/questionApi";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { MessageCircleQuestion, Send, Store } from "lucide-react";

export default function ProductQuestions({ productId, productVendorId, vendorName }) {
  const { data: questions = [] } = useGetProductQuestionsQuery(productId);
  const { data: session } = useSession();

  const [replyTexts, setReplyTexts] = useState({});
  const [replyQuestion] = useReplyQuestionMutation();

  const sessionUserId = session?.user?.id?.toString();
  const vendorId = productVendorId?.toString();

  const isVendorOwner =
    session?.user?.role === "seller" &&
    sessionUserId === vendorId;

  const handleReplyChange = (questionId, text) => {
    setReplyTexts((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const handleReplySubmit = async (questionId) => {
    const text = replyTexts[questionId]?.trim();
    if (!text) return;

    await replyQuestion({ id: questionId, answer: text });

    setReplyTexts((prev) => ({
      ...prev,
      [questionId]: "",
    }));
  };

  return (
    <div className="space-y-4">
      {questions.map((q) => (
        <div
          key={q._id}
          className="bg-white border border-gray-200 rounded-xl p-4 s  transition"
        >
          {/* Question */}
          <div className="flex items-start gap-3">
            <div className="bg-gray-100 p-2 rounded-full">
              <MessageCircleQuestion size={18} className="text-gray-600" />
            </div>

            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">
                {q.userName}
              </p>

              <p className="text-gray-700 text-sm mt-1">{q.question}</p>
            </div>
          </div>

          {/* Vendor Reply Box */}
          {isVendorOwner && !q.answer && (
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={replyTexts[q._id] || ""}
                onChange={(e) =>
                  handleReplyChange(q._id, e.target.value)
                }
                placeholder="Write your reply..."
                className="flex-1 border border-gray-300 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-primary text-sm"
              />

              <button
                onClick={() => handleReplySubmit(q._id)}
                className="flex items-center gap-1 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-full text-sm transition"
              >
                <Send size={14} />
                Reply
              </button>
            </div>
          )}

          {/* Answer */}
          {q.answer && (
            <div className="mt-4 flex gap-3 bg-gray-50 p-3 rounded-lg border">
              <div className="bg-primary/10 p-2 rounded-full">
                <Store size={16} className="text-primary" />
              </div>

              <div>
                <p className="text-xs font-semibold text-primary">
                  {vendorName} replied
                </p>

                <p className="text-sm text-gray-700 mt-1">
                  {q.answer}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}