import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePostMyQuestionMutation } from "../../../../../redux/slices/questionApi/questionApi";

export default function AskQuestionBox({ productId }) {
  const { data: session } = useSession();
  const [question, setQuestion] = useState("");
  const [postMyQuestion] = usePostMyQuestionMutation();

  const handleAsk = async () => {
    if (!session?.user) {
      alert("Login to ask question");
      return;
    }

    if (session.user.role !== "user") {
      alert("Only users can ask questions");
      return;
    }

    if (!question.trim()) return;

    await postMyQuestion({
      productId,
      userName: session.user.name,
      userEmail: session.user.email,
      question,
    });

    setQuestion("");
  };

  return (
    <div className="bg-white border rounded-xl p-4 ">
      
      <p className="text-sm font-semibold text-gray-700 mb-2">
        Ask a question about this product
      </p>

      <div className="flex gap-2 items-center">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type your question..."
          className="flex-1 border border-gray-300 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-primary/30 text-sm"
        />

        <button
          onClick={handleAsk}
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-full text-sm font-medium transition"
        >
          Ask Question
        </button>
      </div>
    </div>
  );
}