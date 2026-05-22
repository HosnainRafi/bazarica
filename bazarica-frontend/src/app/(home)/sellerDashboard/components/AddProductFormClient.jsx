"use client";
import { use, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import imageCompression from "browser-image-compression";
import Swal from "sweetalert2";
import { useAddProductMutation } from "../../../../../redux/slices/sellerApi/sellerApi";
import { useRouter } from "next/navigation";
import axios from "axios";


const SectionTitle = ({ title }) => (
  <h2 className="text-xl font-semibold text-gray-800 mb-4 border-l-4 border-primary pl-3">
    {title}
  </h2>
);

const Field = ({ label, children }) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium text-gray-700">{label}</Label>
    {children}
  </div>
);



export default function AddProductFormClient({ session }) {
  const [addProduct] = useAddProductMutation();
  const [vendorData, setVendorData] = useState(null);
  const [previewImages, setPreviewImages] = useState([]); // Multiple product images
  const [mainImageFile, setMainImageFile] = useState(null); // Single main image
  const [mainImagePreview, setMainImagePreview] = useState(null); // Main image preview
 

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const [loading, setLoading] = useState(false);
  const categoryOptions = [
    "Mobile Phones & Accessories",
    "Laptops & Accessories",
    "Audio & Wearables",
    "TV & Home Entertainment",
    "Smart Home Devices",
    "Womens Fashion",
    "Mens Fashion",
    "Shoes & Bags",
    "Watches & Accessories",
    "Furniture",
    "Kitchen & Dining",
    "Home Décor & Lighting",
    "Bedding & Storage",
    "Skincare & Haircare",
    "Makeup & Fragrance",
    "Mens Grooming",
    "Health & Fitness Products",
    "Baby Clothing & Accessories",
    "Toys & Educational Games",
    "Diapers & Baby Care",
    "Food Staples",
    "Snacks & Beverages",
    "Cleaning & Household Supplies",
    "Pet Food & Supplies",
    "Car & Bike Accessories",
    "Tools & Maintenance",
    "Safety Gear",
    "Books & Novels",
    "Office & School Stationery",
    "Art & Craft Supplies",
    "Gold & Diamond",
    "Silver & Artificial Jewellery",
    "Poultry Medicine",
    "Poultry Feed",
    "Poultry Equipment",
    "Poultry Supplements",
    "Poultry Farming Tools",
  ];
  const router = useRouter();
 useEffect(() => { 
  axios.get('/api/auth/user/update')
  .then(res=>{
    //console.log("res",res.data)
    setVendorData(res.data)
  })
  .catch(err=>{
    console.log(err)
  })
  
 },[])
 console.log("vendorData",vendorData)

  //console.log("vendorData",session)
 const vendorDataNull = session?.user?.areaId || session?.user?.storeId === null

// =============================main image

 const handleMainImageChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const maxSizeMB = 10;
  if (file.size > maxSizeMB * 1024 * 1024) {
    Swal.fire({
      icon: "error",
      title: "Main image too large",
      text: `Main image must be less than ${maxSizeMB}MB.`,
    });
    return;
  }




  setMainImageFile(file);
  setMainImagePreview(URL.createObjectURL(file));
};

const handleProductImagesChange = (e) => {
  const files = Array.from(e.target.files);
  const allowedTypes = ["image/webp", "image/jpeg", "image/jpg", "image/png"];
  const maxSizeMB = 10;

  let validFiles = [];
  let invalidFound = false;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
        icon: "error",
        title: "Invalid File Type",
        text: `${file.name} is not a valid image. Only webp, jpg, jpeg, png allowed.`,
      });
      invalidFound = true;
      continue;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "Image Too Large",
        text: `${file.name} is larger than ${maxSizeMB}MB.`,
      });
      invalidFound = true;
      continue;
    }

    validFiles.push({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    });
  }

  if (previewImages.length + validFiles.length > 6) {
    Swal.fire({
      icon: "error",
      title: "Too Many Images",
      text: "You can upload a maximum of 6 images.",
    });
    validFiles = validFiles.slice(0, 6 - previewImages.length);
  }

  if (validFiles.length > 0) {
    setPreviewImages((prev) => [...prev, ...validFiles]);
  }

  // ✅ Clear the input so the user can re-select the same file if they want
  if (invalidFound) {
    e.target.value = "";
  }
};




const removeImage = (id) => {
  setPreviewImages(prev => prev.filter(img => img.id !== id));
};


  const onSubmit = async (data) => {
    
  setLoading(true);

  try {

    if (!mainImageFile) {
      Swal.fire({
        icon: "error",
        title: "Thumbnail Required",
        text: "Please upload a thumbnail image.",
      });
      setLoading(false);
      return;
    }
    const formData = new FormData();

    // ================= Basic Fields =================
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("returnPolicy", data.returnPolicy);
    formData.append("warntyPolicy", data.warntyPolicy);
    formData.append("category", data.category);
    formData.append("brand", data.brand);
    formData.append("price", data.price);
    formData.append("originalPrice", data.originalPrice || "");
    // formData.append("discount", data.discount || "");
    formData.append("stock", data.stock);
    formData.append("sku", data.sku);
    if (data.color && data.color.trim() !== "") {
    formData.append("color", data.color.trim());
    }

    if (data.size && data.size.trim() !== "") {
    formData.append("size", data.size.trim());
    }

    formData.append("model", data.model || "");
    formData.append("rating", data.rating || 0);
    formData.append("weight", data.weight);
    formData.append("vendorId", session?.user.id);
    formData.append("vendorName", session?.user.name);
    formData.append("vendorEmail", session?.user.email);
    formData.append("storeId", session?.user.storeId || vendorData.storeId);
    formData.append("areaId", session?.user.areaId || vendorData?.areaId);
    formData.append("vendorImage", session?.user.image || "");

    const dimensions = {
      width: data.width,
      height: data.height,
      depth: data.depth,
    };
    formData.append("dimensions", JSON.stringify(dimensions));

    // ================= Main Image =================
    if (mainImageFile) {
      const maxSizeMB = 10;
      if (mainImageFile.size > maxSizeMB * 1024 * 1024) {
        Swal.fire({
          icon: "error",
          title: "Main image too large",
          text: `Main image must be less than ${maxSizeMB}MB.`,
        });
        setLoading(false);
        return;
      }

      const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true };
      const compressedFile = await imageCompression(mainImageFile, options);
      formData.append("image", compressedFile);
    }

    // ================= Multiple Product Images =================
    if (previewImages.length > 0) {
      for (let i = 0; i < previewImages.length; i++) {
        const imgFile = previewImages[i].file;
        const maxSizeMB = 10;
        if (imgFile.size > maxSizeMB * 1024 * 1024) {
          Swal.fire({
            icon: "error",
            title: "Image too large",
            text: `Each image must be less than ${maxSizeMB}MB.`,
          });
          setLoading(false);
          return;
        }

        const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true };
        const compressedImg = await imageCompression(imgFile, options);
        formData.append("productImages", compressedImg);
      }
    }

    // ================= Upload Product =================
    await addProduct(formData).unwrap();

    Swal.fire({
      icon: "success",
      title: "Product Added",
      text: "Your product was successfully added",
    });

    if (session?.user?.role === "admin") {
  router.push("/adminDashboard/products");
} else if (session?.user?.role === "seller") {
  router.push("/sellerDashboard/vendor/my-product");
} else {
  router.push("/products"); // fallback
}

    reset();
    setPreviewImages([]); // clear multiple images
    setMainImageFile(null); // clear main image
    setMainImagePreview(null); // clear main image preview

 } catch (error) {

  console.log("Full Backend Error:", error);
  console.log("Error Data:", error?.data);
  console.log("Error Message:", error?.data?.message);
  console.log("Error Code:", error?.data?.error);
  const backendData = error?.data || error?.error || error;
   const errorCode =
    backendData?.errorCode ||
    backendData?.error ||
    backendData?.code ||
    null;

  const errorMessage =
  backendData?.errorCode
    ? errorMap[backendData.errorCode]
    : backendData?.message ||
      backendData?.error ||
      "Unexpected server error occurred.";

  console.log("Final errorCode:", errorCode);
  console.log("Final errorMessage:", errorMessage);


 console.log("errorCode",errorCode)
  // Backend specific messages
  const errorMap = {
    IMAGE_REQUIRED: "Thumbnail image অবশ্যই দিতে হবে।",
    VALIDATION_FAILED: "সব প্রয়োজনীয় তথ্য পূরণ করুন।",
    INVALID_PRICE: "Price অবশ্যই 0 এর বেশি হতে হবে।",
    INVALID_ORGINAL_PRICE: "Orginal Price অবশ্যই 0 এর বেশি হতে হবে।",
    INVALID_STOCK: "Stock সঠিকভাবে দিতে হবে।",
    INVALID_WEIGHT: "Weight অবশ্যই 0 এর বেশি হতে হবে।",
    STORE_NOT_FOUND: "আপনার Store এখনো অ্যাডমিন দ্বারা অনুমোদিত হয়নি।",
    AREA_NOT_ASSIGNED: "আপনার Delivery Area সেট করা নেই।",
    UPLOAD_ERROR: "ছবি আপলোড করতে সমস্যা হয়েছে।",
    SERVER_ERROR: "সার্ভার সমস্যা হয়েছে, পরে আবার চেষ্টা করুন।",
  };

  Swal.fire({
    icon: "error",
    title: "Product Upload Failed",
    text: errorMap[errorCode] || errorMessage,
  });



} finally {
    setLoading(false);
  }
};



  


  return (
    <form
  onSubmit={handleSubmit(onSubmit)}
  className="max-w-6xl mx-auto bg-white rounded-2xl  border border-gray-200 overflow-hidden"
>
  {/* ================= Header ================= */}
  <div className="px-8 py-6 border-b bg-gradient-to-r from-red-100 to-white">
    <h1 className="text-3xl font-bold text-gray-800">Add New Product</h1>
    <p className="text-sm text-gray-600 mt-1">
      Enter complete and accurate product information
    </p>
  </div>

  <div className="p-8 md:space-y-8 space-y-6">

    {/* ================= Basic Info ================= */}
    <section>
      <SectionTitle title="Basic Information" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Product Name">
  <Input 
    {...register("name", { required: "Product name is required" })} 
    placeholder="AirPods Pro" 
     className={errors.name ? "border-red-500 focus:ring-red-500" : ""}
  />
  {errors.name && (
    <p className="text-red-500   text-sm">{errors.name.message}</p>
  )}
</Field>


        <Field label="Category">
          <select
            {...register("category", { required:" Category is required" })}
            className="input"
            defaultValue=""
          >

            

            <option value="" disabled>Select Category</option>
            {categoryOptions.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>

          {errors.category && (
       <p className="text-red-500 text-sm">{errors.category.message}</p>
        )}
        </Field>

        <Field label="Brand">
          <Input 
          {...register("brand", { required: "Brand name is required" })} 
           className={errors.brand ? "border-red-500 focus:ring-red-500" : ""}
         />
         {errors.brand && (
          <p className="text-red-500 text-sm">{errors.brand.message}</p>
          )}


        </Field>

        <Field label="SKU">
          <Input {...register("sku", { required: "sku is required" })} placeholder="SKU-00123"
           className={errors.sku ? "border-red-500 focus:ring-red-500" : ""} />
          {errors.sku && (
          <p className="text-red-500 text-sm">{errors.sku.message}</p>
          )}
        </Field>
      </div>
    </section>

    {/* ================= Pricing & Stock ================= */}
    <section>
      <SectionTitle title="Pricing & Inventory" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Offer Price">
          <Input 
           type="number" 
           {...register("price", { required: "Offer Price is required"})}
           className={errors.price ? "border-red-500 focus:ring-red-500" : ""} 
          
            />
            {errors.price && (
            <p className="text-red-500 text-sm">{errors.price.message}</p>
          )}
           

        </Field>

        <Field label="Original Price">
          <Input type="number" {...register("originalPrice",{ required:  "Original Price is required" })}
           className={errors.originalPrice ? "border-red-500 focus:ring-red-500" : ""} 

           />
           {errors.originalPrice && (
            <p className="text-red-500 text-sm">{errors.originalPrice.message}</p>
          )}
          
        </Field>

        {/* <Field label="Discount (%)">
          <Input type="number" {...register("discount")} />
        </Field> */}

        <Field label="Stock">
          <Input 
           type="number" 
           {...register("stock", { required: "Stock is required" })} 
           className={errors.stock ? "border-red-500 focus:ring-red-500" : ""} 
           />
          {errors.stock && (
          <p className="text-red-500 text-sm">{errors.stock.message}</p>
          )}
        </Field>

        <Field label="Rating">
          <Input type="number" step="0.1" max="5" {...register("rating")} />
        </Field>
      </div>
    </section>

    {/* ================= Variants ================= */}
    <section>
      <SectionTitle title="Variants & Specifications" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Color (Optional)" >
          <Input {...register("color")} placeholder="Red, Blue" />
        </Field>

        <Field label="Size (Optional)">
          <Input {...register("size")} placeholder="M, L, XL" />
        </Field>

        <Field label="Model (Optional)">
          <Input {...register("model")} />
        </Field>

        <Field label="Weight (kg)">
          <Input 
         type="number" 
         step="0.1"
         min ="0"
        {...register("weight", { required: "Weight is required" })}
        className={errors.weight ? "border-red-500 focus:ring-red-500" : ""}  />
        {errors.weight && (
        <p className="text-red-500 text-sm">{errors.weight.message}</p>
        )}
        </Field>
      </div>
    </section>

    {/* ================= Dimensions ================= */}
    <section>
      <SectionTitle title="Package Dimensions (cm)" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field>
        <Input {...register("width", { required: "Width is required" })} 
         placeholder="Width"
         className={errors.width ? "border-red-500 focus:ring-red-500" : ""} />
          {errors.width && (
        <p className="text-red-500 text-sm">{errors.width.message}</p>
         )}
         </Field>

         <Field>
          <Input {...register("height", { required: "Height is required" })} placeholder="Height"
          className={errors.height ? "border-red-500 focus:ring-red-500" : ""}  />
         {errors.height && (
        <p className="text-red-500 text-sm">{errors.height.message}</p>
         )}
         </Field>

         <Field>
        <Input {...register("depth", { required:"Depth is required" })} placeholder="Depth" 
        className={errors.depth ? "border-red-500 focus:ring-red-500" : ""} />
         {errors.depth && (
        <p className="text-red-500 text-sm">{errors.depth.message}</p>
         )}</Field>
      </div>
    </section>

    {/* ================= Description ================= */}
    <section>
      <SectionTitle title="Product Description" />
      <Textarea
        {...register("description", {required: "Description is required"  })}
        className={`min-h-[140px] ${
                 errors.description ? "border-red-500 focus:ring-red-500" : ""}`}

        
        placeholder="Detailed product description..."
      />
      {errors.description && (
  <p className="text-red-500 text-sm">{errors.description.message}</p>
)}
    </section>

    {/* ================= Policies ================= */}
    <section>
      <SectionTitle title="Policies" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field>
        <Textarea {...register("returnPolicy", { required: "Return policy is required" })} placeholder="Return policy..." 
        className={errors.returnPolicy ? "border-red-500 focus:ring-red-500" : ""}/>
        {errors.returnPolicy && (
  <p className="text-red-500 text-sm">{errors.returnPolicy.message}</p>
)}
</Field>

      <Field>
        <Textarea {...register("warntyPolicy", { required: "Warranty policy is required" })} placeholder="Warranty policy..."
        className={errors.warntyPolicy ? "border-red-500 focus:ring-red-500" : ""} />
        {errors.warntyPolicy && (
  <p className="text-red-500 text-sm">{errors.warntyPolicy.message}</p>
)}</Field>
      </div>
    </section>

    {/* ================= Images ================= */}
    <section>
  <SectionTitle title="Product Images (Each Image Size Max-10MB)" />

  {/* ================= Main Image ================= */}
  <div className="flex flex-col items-center mb-6">
    {/* Header / Label */}
    <span className="mb-2 font-semibold text-gray-700">Thumbnail Image (360⨯360)</span>

    <label className="w-60 h-60 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors duration-300 bg-gray-50 shadow-sm relative overflow-hidden ">
      {mainImagePreview ? (
        <img
          src={mainImagePreview}
          alt="Main Image"
          className="w-full h-full object-cover rounded-xl transition-transform duration-300 hover:scale-105"
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 hover:text-primary">
          {/* Upload Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 mb-2 text-gray-300 hover:text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v-4a4 4 0 014-4h8a4 4 0 014 4v4M4 16h16M12 12v8" />
          </svg>
          <span className="text-center  text-sm hover:text-primary">Click to upload Thumbnail image</span>
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleMainImageChange}
      />
    </label>
  </div>

  {/* ================= Multiple Product Images ================= */}
  <div className="flex flex-col">
    {/* Header / Label */}
    <span className="mb-2 font-semibold text-gray-700">Product Images (Max 6)</span>

    <div className="flex flex-wrap justify-start gap-4">
      {/* Add Image Button */}
      {previewImages.length < 6 && (
        <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed rounded-xl cursor-pointer hover:border-primary transition-all duration-300 bg-gray-50 shadow-sm hover:shadow-md group overflow-hidden relative">
          <span className="text-gray-400 text-center text-sm group-hover:text-primary transition-colors duration-300">
            Click or Drag
          </span>
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={handleProductImagesChange}
          />
        </label>
      )}

      {/* Preview Uploaded Images */}
      {previewImages.map(img => (
        <div
          key={img.id}
          className="relative w-32 h-32 rounded-xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <img
            src={img.preview}
            alt="preview"
            className="w-full h-full object-cover cursor-pointer transition-transform duration-300 hover:scale-105"
            onClick={() => window.open(img.preview, "_blank")}
          />
          {/* Remove Image Button */}
          <button
            type="button"
            onClick={() => removeImage(img.id)}
            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 shadow-md transition-colors duration-300"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  </div>
</section>



    {/* ================= Submit ================= */}
    <div className="pt-6 border-t">
      {/* {vendorDataNull && (
        <p className="text-center text-red-500 mb-4">
          Please wait, vendor data loading...
        </p>
      )} */}

      <Button
        type="submit"
        disabled={loading }
        className="w-full h-14 text-lg rounded-xl bg-primary hover:bg-red-500"
      >
        {loading ? "Uploading..." : "Submit Product"}
      </Button>
    </div>
  </div>
</form>

  );
}