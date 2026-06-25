"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API = "http://localhost:5000/api";

function getToken() {
  return document.cookie
    .split("; ")
    .find((r) => r.startsWith("admin_token="))
    ?.split("=")[1];
}

const emptyForm = {
  productName: "",
  category: "",
  description: "",
  price: "",
  stock: "",
  isActive: true,
  image: null,
};

export default function Dashboard() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API}/products`);
      const data = await res.json();
      setProducts(data.data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    document.cookie = "admin_token=; path=/; max-age=0";
    localStorage.removeItem("admin_user");
    router.push("/login");
  };

  const openAdd = () => {
    setForm(emptyForm);
    setFormError("");
    setModal("add");
  };

  const openEdit = (product) => {
    setSelected(product);
    setForm({
      productName: product.productName,
      category: product.category,
      description: product.description,
      price: product.price,
      stock: product.stock,
      isActive: product.isActive,
      image: null,
    });
    setFormError("");
    setModal("edit");
  };

  const openDelete = (product) => {
    setSelected(product);
    setModal("delete");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("productName", form.productName);
      fd.append("category", form.category);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("stock", form.stock);
      if (form.image) fd.append("image", form.image);

      const res = await fetch(`${API}/products`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      const data = await res.json();
      if (!data.success) {
        setFormError(data.message);
        return;
      }
      await fetchProducts();
      setModal(null);
    } catch {
      setFormError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("productName", form.productName);
      fd.append("category", form.category);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("stock", form.stock);
      fd.append("isActive", form.isActive);
      if (form.image) fd.append("image", form.image);

      const res = await fetch(`${API}/products/${selected._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      const data = await res.json();
      if (!data.success) {
        setFormError(data.message);
        return;
      }
      await fetchProducts();
      setModal(null);
    } catch {
      setFormError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/products/${selected._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        await fetchProducts();
        setModal(null);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setSubmitting(false);
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filtered = products.filter((p) => {
    const matchSearch = p.productName
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchCat =
      selectedCategory === "All" || p.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-800">Products</span>
        <div className="flex items-center gap-4">
          <button
            onClick={openAdd}
            className="text-sm bg-gray-800 cursor-pointer text-white px-3 py-1.5 rounded-md hover:bg-gray-700 transition-colors"
          >
            + Add
          </button>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="px-6 py-5">
        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-5">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-md text-black px-3 py-1.5 text-sm outline-none focus:border-gray-400 w-52"
          />
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-md cursor-pointer text-xs border transition-colors
                  ${
                    selectedCategory === cat
                      ? "bg-gray-800 text-white border-gray-800"
                      : "text-gray-500 border-gray-200 hover:border-gray-400"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-sm text-gray-400 py-10 text-center">Loading...</p>
        )}

        {/* Table */}
        {!loading && (
          <div className="border border-gray-100 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Product", "Category", "Price", "Stock", ""].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-2.5 text-xs text-gray-400 font-medium"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-sm text-gray-400"
                    >
                      No products found
                    </td>
                  </tr>
                )}
                {filtered.map((product) => (
                  <tr
                    key={product._id}
                    className="border-t border-gray-50 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.productName}
                          className="w-9 h-9 rounded-md object-cover bg-gray-100"
                        />
                        <div>
                          <p className="text-gray-800 font-medium truncate max-w-[150px]">
                            {product.productName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {product.sku || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {product.category}
                    </td>
                    <td className="px-4 py-3 text-gray-800 font-medium">
                      ₹{product.price.toLocaleString()}
                    </td>
                    <td
                      className={`px-4 py-3 font-medium ${product.stock < 20 ? "text-red-500" : "text-gray-600"}`}
                    >
                      {product.stock}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="text-xs text-gray-500 cursor-pointer hover:text-gray-800 border border-gray-200 px-2.5 py-1 rounded-md hover:border-gray-400 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDelete(product)}
                          className="text-xs text-red-400 cursor-pointer hover:text-red-600 border border-red-100 px-2.5 py-1 rounded-md hover:border-red-300 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(modal === "add" || modal === "edit") && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-800">
                {modal === "add" ? "Add Product" : "Edit Product"}
              </h2>
              <button
                onClick={() => setModal(null)}
                className="text-gray-400 hover:text-gray-600 text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={modal === "add" ? handleAdd : handleEdit}
              className="p-5 space-y-3"
            >
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Product Name
                </label>
                <input
                  value={form.productName}
                  onChange={(e) =>
                    setForm({ ...form, productName: e.target.value })
                  }
                  required
                  className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm outline-none text-black focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Category
                </label>
                <input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  required
                  className="w-full border border-gray-200 rounded-md text-black px-3 py-2 text-sm outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                  rows={3}
                  className="w-full border border-gray-200 rounded-md text-black px-3 py-2 text-sm outline-none focus:border-gray-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    required
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-black text-sm outline-none focus:border-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-md text-black px-3 py-2 text-sm outline-none focus:border-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Image{" "}
                  {modal === "edit" && (
                    <span className="text-gray-400">
                      (leave empty to keep current)
                    </span>
                  )}
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={(e) =>
                    setForm({ ...form, image: e.target.files[0] })
                  }
                  required={modal === "add"}
                  className="w-full text-sm text-gray-500  file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-gray-100 file:text-gray-600"
                />
              </div>

              {formError && <p className="text-xs text-red-500">{formError}</p>}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="flex-1 border cursor-pointer border-gray-200 rounded-md py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-gray-800 cursor-pointer text-white rounded-md py-2 text-sm hover:bg-gray-700 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : modal === "add" ? "Add" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modal === "delete" && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h2 className="text-sm font-semibold text-gray-800 mb-1">
              Delete product?
            </h2>
            <p className="text-sm text-gray-400 mb-5">
              "{selected?.productName}" will be permanently removed.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setModal(null)}
                className="flex-1 border border-gray-200 cursor-pointer rounded-md py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={submitting}
                className="flex-1 bg-red-500 text-white cursor-pointer rounded-md py-2 text-sm hover:bg-red-600 disabled:opacity-50"
              >
                {submitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
