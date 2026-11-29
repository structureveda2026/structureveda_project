import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/context/ToastContext";
import BulkMantraModal from "../components/BulkMantraModal";

const VEDA_IDS = new Set(["rigveda", "yajurveda", "samaveda", "atharvaveda"]);

const BulkSuktaUploadPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const requestedVedaId = searchParams.get("vedaId") || "rigveda";
  const defaultVedaId = VEDA_IDS.has(requestedVedaId) ? requestedVedaId : "rigveda";
  const defaultNodeId = searchParams.get("nodeId") || undefined;
  const editMode = searchParams.get("mode") === "edit";

  const backToList = () => {
    const params = new URLSearchParams();
    params.set("vedaId", defaultVedaId);
    if (defaultNodeId) params.set("nodeId", defaultNodeId);
    const sectionRef = searchParams.get("sectionRef");
    if (sectionRef) params.set("sectionRef", sectionRef);
    navigate(`/admin/library/mantras?${params.toString()}`);
  };

  return (
    <BulkMantraModal
      isOpen
      displayMode="page"
      editMode={editMode}
      defaultVedaId={defaultVedaId}
      defaultNodeId={defaultNodeId}
      onClose={backToList}
      onSuccess={(result) => {
        const failed = result.errors?.length || 0;
        const count = result.versesStored || 0;
        showToast(
          count
            ? `Sukta saved with ${count} verses${result.deleted ? `; ${result.deleted} older separate records cleaned up` : ""}${failed ? `; ${failed} import errors` : ""}.`
            : failed
              ? `Import finished with ${failed} error(s). Review the import result before leaving this page.`
              : "Sukta uploaded successfully.",
          failed ? "error" : "success",
        );
        if (!failed) backToList();
      }}
    />
  );
};

export default BulkSuktaUploadPage;
