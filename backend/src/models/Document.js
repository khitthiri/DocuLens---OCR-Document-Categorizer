import mongoose from "mongoose";

// One categorized block: a heading plus the text the AI placed under it.
const sectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true },
    content: { type: String, default: "" },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, default: "Untitled document" },
    imageUrl: { type: String, required: true }, // permanent Cloudinary URL
    imagePublicId: { type: String }, // used to delete the image later
    rawText: { type: String, default: "" }, // full OCR output
    sections: { type: [sectionSchema], default: [] },
    // The heading set the user asked the AI to organize under.
    requestedHeadings: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["processing", "done", "failed"],
      default: "processing",
    },
  },
  { timestamps: true }
);

// Text index powers cross-document search of scanned content.
documentSchema.index({ rawText: "text", title: "text" });

export default mongoose.model("Document", documentSchema);
