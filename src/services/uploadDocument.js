import fetch from "node-fetch";
import FormData from "form-data";
import fs from "fs";
import {config} from "../config/index.js"; // adjust path

/**
 * Upload a document to the API
 * @param {Object} params
 * @param {string} params.ownerId - UUID of the owner
 * @param {string} params.ownerTypeName - Owner type
 * @param {string} params.uploadContextName - Context for upload
 * @param {Array<string>} params.titles - Array of titles
 * @param {Array<string>} [params.descriptions] - Array of descriptions (optional)
 * @param {Array<string>} params.filePaths - Local file paths to upload
 */
export async function uploadDocument({
  ownerId,
  type_id,
  ownerTypeName,
  uploadContextName,
  titles,
  descriptions = [],
  filePaths = []
}) {
  try {
    const form = new FormData();

    form.append("owner_id", ownerId);
    form.append("type_id", type_id);
    form.append("owner_type_name", ownerTypeName);
    form.append("upload_context_name", uploadContextName);
    form.append("titles", JSON.stringify(titles));
    if (descriptions.length > 0) {
      form.append("descriptions", JSON.stringify(descriptions));
    }

    // Attach files
    for (const filePath of filePaths) {
      form.append("files", fs.createReadStream(filePath))
    }

    const response = await fetch(`${config.document_ip}/documents/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.DOCUMENT_API_KEY}`, // include if required
        ...form.getHeaders()
      },
      body: form
    });
    console.log(response)
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to upload document: ${response.status} ${errorText}`)
    }

    const result = await response.json();
    console.log("✅ Document uploaded successfully:", result);
    return result;
  } catch (err) {
    console.error("❌ Error uploading document:", err.message);
    throw err;
  }
}
