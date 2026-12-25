import React, { useEffect, useRef, useState } from "react";
import PhotoCameraOutlined from "@mui/icons-material/PhotoCameraOutlined";
import useApi from "../utils/useApi";
import { initials } from "../utils/student";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

// The student's photo, or their initials. Photos are private, so they are
// fetched with the signed-in user's token. With canChange, clicking it
// uploads a new one.
export default function ProfilePhoto({ student, canChange = false }) {
  const api = useApi();
  const input = useRef(null);
  const [url, setUrl] = useState("");
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const hasPhoto = Boolean(student.profilePhotoPath) || version > 0;

  useEffect(() => {
    if (!hasPhoto) return undefined;
    let made = "";
    let live = true;
    api
      .get(`/api/students/${student._id}/photo`, { responseType: "blob", params: { v: version } })
      .then(({ data }) => {
        if (!live) return;
        made = URL.createObjectURL(data);
        setUrl(made);
      })
      .catch(() => live && setUrl(""));
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [api, student._id, hasPhoto, version]);

  const upload = async ({ target }) => {
    const file = target.files?.[0];
    target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return setMessage("Choose a JPG, PNG or WebP photo.");
    if (file.size > MAX_BYTES) return setMessage("Choose a photo under 2 MB.");
    setBusy(true);
    setMessage("");
    const form = new FormData();
    form.append("photo", file);
    try {
      await api.post(`/api/students/${student._id}/photo`, form, { timeout: 60000 });
      setVersion((v) => v + 1);
      setMessage("Photo saved.");
    } catch (err) {
      setMessage(
        err.response?.status === 401
          ? "Your session has expired. Log out and sign in again."
          : err.response?.data?.message || "Could not upload the photo. Try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const face = url ? (
    <img src={url} alt="" />
  ) : (
    <span aria-hidden="true">{initials(student)}</span>
  );

  if (!canChange) return <span className="record-initials">{face}</span>;

  return (
    <div className="record-photo">
      <button
        type="button"
        className="record-initials is-button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={hasPhoto ? "Change profile photo" : "Add a profile photo"}
        title={hasPhoto ? "Change photo" : "Add a photo"}
      >
        {face}
        <span className="record-photo-badge" aria-hidden="true">
          <PhotoCameraOutlined fontSize="inherit" />
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(",")}
        onChange={upload}
        hidden
      />
      {(busy || message) && (
        <span className="record-photo-note" role="status">
          {busy ? "Uploading…" : message}
        </span>
      )}
    </div>
  );
}
