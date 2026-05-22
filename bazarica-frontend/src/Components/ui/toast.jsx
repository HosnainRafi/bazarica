import { toast } from "react-hot-toast";
import { X, CheckCircle2, AlertCircle } from "lucide-react";

const baseStyle =
  "relative flex items-center gap-3 w-[240px] md:w-[300px] rounded-md px-3 py-3 md:py-4 shadow-md border";


export const showSuccessToast = (message) => {
  toast.custom(
    (t) => (
      <div
        className={`${baseStyle} bg-green-50 border-green-200`}
        style={{
          animation: `${t.visible ? "toastIn 0.4s ease forwards" : "toastOut 0.2s ease forwards"}`
        }}
      >
        {/* Close Button */}
        <button
          onClick={() => toast.dismiss(t.id)}
          className="absolute -top-2 -left-2 bg-green-100 border border-green-200 rounded-full p-1 text-green-600 hover:bg-green-200 transition"
        >
          <X size={11} />
        </button>

        {/* Icon */}
        <div className="bg-green-500 rounded-full ">
          <CheckCircle2 className="text-white w-4 h-4" />
        </div>

        {/* Message */}
        <p className="text-sm font-medium text-green-800">
          {message}
        </p>

        {/* Bottom Progress Bar */}
        <div
          className="absolute bottom-0 left-0 h-1 bg-green-500"
          style={{
            animation: "toastBar 2s linear forwards"
          }}
        />
      </div>
    ),
    { duration: 2000 }
  );
};


export const showErrorToast = (message) => {
  toast.custom(
    (t) => (
      <div
        className={`${baseStyle} bg-red-50 border-red-200`}
        style={{
          animation: `${t.visible ? "toastIn 0.4s ease forwards" : "toastOut 0.2s ease forwards"}`
        }}
      >
        <button
          onClick={() => toast.dismiss(t.id)}
          className="absolute -top-2 -left-2 bg-red-100 border border-red-200 rounded-full p-1 text-red-600 hover:bg-red-200 transition"
        >
          <X size={11} />
        </button>

        <div className="bg-red-500 rounded-full ">
          <AlertCircle className="text-white w-4 h-4" />
        </div>

        <p className="text-sm font-medium text-red-800">
          {message}
        </p>

        <div
          className="absolute bottom-0 left-0 h-1 bg-red-500"
          style={{
            animation: "toastBar 2s linear forwards"
          }}
        />
      </div>
    ),
    { duration: 2000 }
  );
};

