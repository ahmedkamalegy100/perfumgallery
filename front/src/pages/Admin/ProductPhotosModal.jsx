// src/pages/Admin/ProductPhotosModal.jsx
// Add / remove photos on an existing product without changing its other details.
import React, { useState, useEffect } from "react";
import { FaTimes, FaUpload, FaTrash } from "react-icons/fa";
import { getAllProducts, updateProduct, uploadImage } from "../../services/api";

const MAX_SIZE = 5 * 1024 * 1024;

// `images` may arrive as an array or as a JSON string
const toList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
    throw new Error("Unexpected format for product images");
  }
  return [];
};

// Always read the latest copy from the database, never the formatted one on screen
const fetchFresh = async (category, code) => {
  const data = await getAllProducts({ limit: 1000 });
  const found =
    data.success &&
    data.products.find((p) => p.code === code && (!p.category || p.category === category));
  if (!found) throw new Error("Product not found in database");
  return found;
};

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

const ProductPhotosModal = ({ product, onClose, onSaved }) => {
  const [original, setOriginal] = useState(null);
  const [photos, setPhotos] = useState([]); // saved URLs that will be kept
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [newFiles, setNewFiles] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const fresh = await fetchFresh(product.category, product.code);
        const gallery = toList(fresh.images);
        if (gallery.some((u) => typeof u !== "string")) {
          throw new Error("Unexpected format for product images");
        }
        if (!active) return;
        setOriginal(fresh);
        setPhotos([...new Set([fresh.image_front, fresh.image_back, ...gallery].filter(Boolean))]);
        setFront(fresh.image_front || "");
        setBack(fresh.image_back || "");
      } catch (e) {
        if (active) setError(e.message);
      }
    })();
    return () => { active = false; };
  }, [product.category, product.code]);

  // If the API doesn't return the gallery, don't send it, or we could erase it
  const hasGallery = original ? original.images !== undefined : false;

  const addFiles = (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    const valid = selected.filter((f) => f.type.startsWith("image/") && f.size <= MAX_SIZE);
    if (valid.length < selected.length) alert("❌ Only images under 5MB are allowed.");
    setNewFiles((prev) => [
      ...prev,
      ...valid.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  };

  const removePhoto = (url) => {
    const remaining = photos.filter((u) => u !== url);
    if (remaining.length === 0 && newFiles.length === 0) {
      alert("❌ A product needs at least one photo. Add a new one first.");
      return;
    }
    setPhotos(remaining);
    if (url === back) setBack("");
    if (url === front) setFront(remaining.find((u) => u !== back) || remaining[0] || "");
  };

  const chooseFront = (url) => {
    if (url === back) setBack(front);
    setFront(url);
  };

  const chooseBack = (url) => {
    if (url === front) return;
    setBack(url);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");

      const uploaded = [];
      for (const item of newFiles) uploaded.push(await uploadImage(item.file));

      const finalPhotos = [...photos, ...uploaded];
      const finalFront = front || finalPhotos[0];
      const finalBack = back === finalFront ? "" : back;

      // Re-read right before saving so a recent stock or price change isn't overwritten
      const latest = await fetchFresh(product.category, product.code);

      const payload = {
        name: latest.name,
        brand: latest.brand,
        price: parseFloat(String(latest.price).replace(/,/g, "").match(/\d+(\.\d+)?/)?.[0]),
        stock: parseInt(latest.stock, 10),
        description: latest.description,
        gender: latest.gender,
        image_front: finalFront,
        image_back: finalBack,
      };
      if (hasGallery) payload.images = finalPhotos;

      const result = await updateProduct(product.category, product.code, payload);
      if (!result.success) throw new Error(result.message || "Update failed");

      // Confirm the server really stored the photos
      const check = await fetchFresh(product.category, product.code);
      const stored =
        (check.image_front || "") === finalFront &&
        (check.image_back || "") === finalBack &&
        (!hasGallery || sameSet(toList(check.images), finalPhotos));

      await onSaved();
      if (!stored) {
        throw new Error(
          "The server replied OK but did not store all photo changes. Check the backend update route."
        );
      }
      alert("✅ Photos updated!");
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-60 p-3">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-4 sm:p-6">
        <div className="flex justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Product Photos</h2>
            <p className="text-sm text-gray-500">{product.name} ({product.code})</p>
          </div>
          <button onClick={onClose} disabled={saving} className="text-gray-500 p-1" title="Close">
            <FaTimes className="text-xl" />
          </button>
        </div>

        {error && <p className="mb-3 text-sm text-red-600">❌ {error}</p>}

        {!original ? (
          !error && <p className="text-sm text-gray-500">Loading photos...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((url) => (
                <div key={url} className="border border-gray-200 dark:border-gray-600 rounded-lg p-1.5">
                  <img src={url} alt="" className="w-full h-32 object-cover rounded-md" />
                  <div className="flex items-center justify-between mt-1.5 text-xs">
                    <button type="button" disabled={saving} onClick={() => chooseFront(url)}
                      className={`px-2 py-1 rounded ${front === url ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"}`}>
                      Front
                    </button>
                    <button type="button" disabled={saving || front === url} onClick={() => chooseBack(url)}
                      className={`px-2 py-1 rounded disabled:opacity-40 ${back === url ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"}`}>
                      Back
                    </button>
                    <button type="button" disabled={saving} onClick={() => removePhoto(url)}
                      className="p-1.5 text-red-600" title="Delete photo">
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}

              {newFiles.map((item, i) => (
                <div key={item.preview} className="border-2 border-dashed border-green-500 rounded-lg p-1.5">
                  <img src={item.preview} alt="" className="w-full h-32 object-cover rounded-md" />
                  <div className="flex items-center justify-between mt-1.5 text-xs">
                    <span className="text-green-600 font-semibold">New</span>
                    <button type="button" disabled={saving} className="p-1.5 text-red-600" title="Remove"
                      onClick={() => {
                        if (photos.length === 0 && newFiles.length === 1) return;
                        setNewFiles((prev) => prev.filter((_, idx) => idx !== i));
                      }}>
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <label className="mt-4 flex items-center justify-center gap-2 py-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer text-sm text-gray-500">
              <FaUpload /> Add photos (max 5MB each)
              <input type="file" multiple accept="image/*" className="hidden" onChange={addFiles} disabled={saving} />
            </label>
            {!hasGallery && (
              <p className="mt-2 text-xs text-amber-600">
                The API did not return this product's gallery, so only Front and Back can be saved.
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button onClick={onClose} disabled={saving}
                className="px-5 py-2.5 bg-gray-200 text-gray-800 rounded-lg font-semibold">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50">
                {saving ? "Saving..." : "Save Photos"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductPhotosModal;