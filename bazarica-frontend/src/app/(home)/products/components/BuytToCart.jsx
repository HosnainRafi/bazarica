import axios from "axios";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { HiShoppingCart } from "react-icons/hi";
import { motion } from "framer-motion";
import { showSuccessToast, showErrorToast } from "../../../../Components/ui/toast"; // update path if needed



import { addToCart } from "../../../../../redux/slices/cartApi/cartSlices";
import { useAddMyCartsMutation } from "../../../../../redux/slices/cartApi/cartApi";
import { RiShoppingBag3Fill } from "react-icons/ri";


const BuyToCart = ({ product,  selectedColor , selectedSize, quantity  }) => {
    const { data: session } = useSession();
    const router = useRouter();
    const dispatch = useDispatch();
   
 console.log("products : ", product)


    const [addMyCart, isSuccess] = useAddMyCartsMutation();


    const handleAddToCart = async () => {

        if (!session?.user) {
          showErrorToast("Please login first");
            router.push('/login');
            return;
        }
     
        // 🎨 Color check
    // if (!selectedColor) {
    //   Swal.fire({
    //     icon: "warning",
    //     title: "Select Color",
    //     text: "Please select a color before adding to cart",
    //   });
    //   return;
    // }

 
        const data = {
            userId: session?.user?.userId,
            userEmail: session?.user?.email,
            productId: product?._id,
            quantity,
            selectedColor,
            selectedSize,
        };

        try {
            const res = await addMyCart(data);
            if (isSuccess) {
                dispatch(addToCart({ ...data }));
                router.push("/user-dashboard/my-cart");
               // showSuccessToast("Added to cart!");

            }
        } catch (error) {
           showErrorToast("Failed to add!");

        }
    };
    return (
        <motion.button
  onClick={handleAddToCart}
  disabled={product.stock <= 0}
  initial="rest"
  whileHover={product.stock > 0 ? "hover" : "rest"}
  whileTap={product.stock > 0 ? "tap" : "rest"}
  variants={{
    rest: {
      boxShadow: "0px 0px 0px rgba(0,0,0,0)",
      opacity: 1,
    },
    hover: {
      boxShadow: "0px 8px 20px rgba(0,0,0,0.15)",
      opacity: 1,
    },
    tap: {
      opacity: 0.9,
    },
  }}
  transition={{ duration: 0.25, ease: "easeOut" }}
  className={` py-2 md:py-2 w-full rounded-full font-medium transform transition-all duration-500 ease-in-out
             hover:-translate-y-1 hover:scale-100 
    flex items-center justify-center gap-2 shadow-sm
    ${product.stock > 0
      ? "bg-gradient-to-br from-[#FF4647] to-red-500 text-white"
      : "bg-gray-300 text-gray-600 cursor-not-allowed"
    }`}
>
  {/* Icon motion */}
  <motion.span
    variants={{
      rest: { x: 0 },
      hover: { x: 4 },
    }}
    transition={{ duration: 0.25 }}
    className="flex items-center"
  >
    <RiShoppingBag3Fill  size={20}/>
  </motion.span>

  <span>
    Buy Now {!session?.user ? "" : ""}
  </span>
</motion.button>


    );
};

export default BuyToCart;