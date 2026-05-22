'use client';


import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import Swal from "sweetalert2";
import { usePostMyReviewMutation } from "../../../../../redux/slices/review/review";
import { useSession } from "next-auth/react";



const ReviewDialog = ({ data, onSuccess }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { data: session } = useSession();

    // RTK Query mutation hook
    const [postReview, { isLoading }] = usePostMyReviewMutation();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const rating = parseInt(formData.get("rating"));
        const review = formData.get("review");

        // Basic validation
        if (!rating || rating < 1 || rating > 5 || !review) {
            Swal.fire({
                title: "Invalid input",
                text: "Please enter a valid rating (1-5) and review text.",
                icon: "warning",
                confirmButtonText: "OK",
            });
            return;
        }

        const payload = {
  ...data,
  userName: session?.user?.name,
  userImage: session?.user?.image,
  rating,
  review,
};
        try {
            const result = await postReview(payload).unwrap();

            if (result?.result?.insertedId) {
                setIsOpen(false);
                Swal.fire({
                    title: "Success",
                    text: "Your review has been submitted!",
                    icon: "success",
                    confirmButtonText: "OK",
                });
                onSuccess?.();
            } else {
                throw new Error("Failed to insert review");
            }
        } catch (error) {
            console.error("Review submission failed:", error);

            const errorMessage =
                error?.data?.error ||
                error?.message ||
                "Something went wrong while submitting your review.";

            Swal.fire({
                title: "Error",
                text: errorMessage,
                icon: "error",
                confirmButtonText: "OK",
            });
        }
    };

    return (
        <div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <button variant="outline" className="hover:bg-primary/7 border border-primary border-2 hover:text-primary   bg-primary px-4 md:px-6 py-2 text-white font-semibold text-sm rounded-full"> Write Review</button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <form onSubmit={handleSubmit}>
                        <DialogHeader>
                            <DialogTitle>Submit Your Review</DialogTitle>
                            <DialogDescription>
                                Give a rating and share your feedback. Click submit when you&apos;re done.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="rating">Rating (1 - 5)</Label>
                                <Input
                                    id="rating"
                                    name="rating"
                                    type="number"
                                    min="1"
                                    max="5"
                                    placeholder="Enter a number"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="review">Review</Label>
                                <Textarea
                                    id="review"
                                    name="review"
                                    placeholder="Write your review here..."
                                    rows={4}
                                    required
                                />
                            </div>
                        </div>
                        <DialogFooter className="mt-4">
                            <DialogClose asChild>
                                <Button variant="outline" type="button">
                                    Cancel
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? "Submitting..." : "Submit"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ReviewDialog;