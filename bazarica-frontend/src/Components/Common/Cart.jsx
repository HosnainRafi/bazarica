
import { MdOutlineShoppingCart } from "react-icons/md";

import Link from "next/link";
import { useSelector } from "react-redux";

const Cart = () => {
    const count = useSelector((state) => state.cart.count);
    return (
        <Link href={'/user-dashboard/my-cart'}>
            <button className="flex flex-col items-center  transition-colors relative">
                <MdOutlineShoppingCart className="w-5 h-5" />
                <span className="text-xs">Cart</span>
                <span className="absolute -top-1 -right-2 bg-white text-red-500 text-[10px] rounded-full w-3 h-3 flex items-center justify-center font-semibold">
                    {count}
                </span>
                
            </button>
        </Link>
    );
};

export default Cart;