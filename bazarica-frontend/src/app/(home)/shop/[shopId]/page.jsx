import SellerShopPage from "./SellerShopPage/page";


export default function Page({ params }) {
  // Now params.shopId exists
  return <SellerShopPage sellerId={params.shopId} />;
}
