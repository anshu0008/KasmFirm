import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmDropdownInput,
  KasmGrid,
  KasmIcon,
  KasmIconButton,
  KasmInput,
  KasmInputToggleSwitch,
  KasmModal,
  KasmNoDataPresent,
  KasmSectionCard,
  KasmStack,
  KasmTypography,
} from "../../components/common/package";
import { useAuth } from "../../context/AuthContext";
import {
  useCreateInsight,
  useInsight,
  useUpdateInsight,
} from "../../services/query/useInsights";
import { useAssignees, useMedia, useStaff } from "../../services/query/useApiQueries";
import { InsightCategories } from "../../types";
import { EditorSkeleton } from "../../components/ui/Skeleton";

const getAuthorInitials = (name = "") => {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter((part) => part && !/^(ca|cs|adv|dr|mr|ms|mrs)\.?$/i.test(part));
  if (parts.length === 0) return "KC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const AdminInsightEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const canPublish = hasPermission("publish_insights");
  const canManageStaff = hasPermission("manage_settings");
  const isEditMode = Boolean(id && id !== "new");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("GST");
  const [summary, setSummary] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [showStatutory, setShowStatutory] = useState(false);
  const [newsSource, setNewsSource] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [newsDate, setNewsDate] = useState("");
  const [firmTake, setFirmTake] = useState("");
  const [keyImplications, setKeyImplications] = useState([]);
  const [newImplicationInput, setNewImplicationInput] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [status, setStatus] = useState(canPublish ? "Published" : "Draft");
  const [publishAtDate, setPublishAtDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [featured, setFeatured] = useState(false);
  const [isDailyTake, setIsDailyTake] = useState(false);
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [legacyAuthor, setLegacyAuthor] = useState(null);

  const wordCount = [summary, firmTake, content]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200));

  const [error, setError] = useState(null);
  const formHydratedId = useRef(null);
  const insightQuery = useInsight(isEditMode ? id : undefined);
  const mediaQuery = useMedia();
  const assigneesQuery = useAssignees();
  const staffQuery = useStaff(canManageStaff);
  const createInsight = useCreateInsight();
  const updateInsight = useUpdateInsight();
  const loading = createInsight.isPending || updateInsight.isPending;
  const mediaAssets = mediaQuery.data || [];
  const selectedAsset = mediaAssets.find(
    (asset) => asset.url === featuredImage,
  );

  const firmMembers = React.useMemo(() => {
    const byId = new Map();
    const staffList = (staffQuery.data || []).filter(
      (member) =>
        (member.status || "Active") === "Active" &&
        member.role !== "System Support",
    );
    const assigneeList = (assigneesQuery.data || []).filter(
      (member) => member.role !== "System Support",
    );

    for (const member of assigneeList) {
      byId.set(member.id, {
        id: member.id,
        name: member.name,
        role: member.role,
        avatar: member.avatarUrl || "",
      });
    }
    for (const member of staffList) {
      const existing = byId.get(member.id) || {};
      byId.set(member.id, {
        id: member.id,
        name: member.name || existing.name,
        role: member.role || existing.role,
        avatar: member.avatarUrl || existing.avatar || "",
      });
    }
    const currentId = user?.staffId || user?.id;
    if (currentId && user?.name && user?.role !== "System Support") {
      const existing = byId.get(currentId) || {};
      byId.set(currentId, {
        id: currentId,
        name: user.name,
        role: user.role || existing.role || "Partner",
        avatar: user.profileImage || existing.avatar || "",
      });
    }
    return Array.from(byId.values());
  }, [assigneesQuery.data, staffQuery.data, user]);

  useEffect(() => {
    if (!selectedAuthorId && !isEditMode && user?.role !== "System Support") {
      const currentId = user?.staffId || user?.id;
      if (currentId && firmMembers.some((member) => member.id === currentId)) {
        setSelectedAuthorId(currentId);
      }
    }
  }, [firmMembers, isEditMode, selectedAuthorId, user]);

  useEffect(() => {
    const item = insightQuery.data;
    if (!isEditMode || !id || !item || formHydratedId.current === id) return;
    formHydratedId.current = id;
    setTitle(item.title);
    setSlug(item.slug);
    setCategory(item.category);
    setSummary(item.summary);
    setFeaturedImage(item.featuredImage);
    setNewsSource(item.newsSource || "");
    setSourceUrl(item.sourceUrl || "");
    setNewsDate(item.newsDate || "");
    setFirmTake(item.firmTake || "");
    setKeyImplications(item.keyImplications || []);
    setShowStatutory(
      Boolean(
        item.newsSource ||
          item.sourceUrl ||
          item.newsDate ||
          item.firmTake ||
          (item.keyImplications && item.keyImplications.length > 0),
      ),
    );
    setContent(item.content);
    setTagsInput(item.tags.join(", "));
    setStatus(item.status);
    setPublishAtDate(
      item.publishAt
        ? item.publishAt.split("T")[0]
        : new Date().toISOString().split("T")[0],
    );
    setFeatured(!!item.featured);
    setIsDailyTake(!!item.isDailyTake);
    const matchedMember = firmMembers.find(
      (member) =>
        member.name?.toLowerCase() === item.author?.name?.toLowerCase(),
    );
    if (matchedMember) {
      setSelectedAuthorId(matchedMember.id);
      setLegacyAuthor(null);
    } else if (item.author?.name) {
      setLegacyAuthor(item.author);
      setSelectedAuthorId("__legacy__");
    }
  }, [firmMembers, id, insightQuery.data, isEditMode]);

  const handleTitleChange = (event) => {
    const val = event.target.value;
    setTitle(val);
    if (!isEditMode || !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-")
          .slice(0, 75),
      );
    }
  };

  const handleAddImplication = () => {
    if (!newImplicationInput.trim()) return;
    setKeyImplications([...keyImplications, newImplicationInput.trim()]);
    setNewImplicationInput("");
  };

  const handleRemoveImplication = (index) => {
    setKeyImplications(
      keyImplications.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Please provide at least a Title and Editorial Content.");
      return;
    }
    if (!featuredImage.trim()) {
      setError("Please select a Featured Cover Image from the Media Library.");
      return;
    }
    if (!selectedAuthorId) {
      setError("Please select a firm member in Published By.");
      return;
    }
    setError(null);
    const tagsArray = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    const chosenMember =
      selectedAuthorId === "__legacy__" && legacyAuthor
        ? legacyAuthor
        : firmMembers.find((member) => member.id === selectedAuthorId) || {
            name: user?.name || "KASM & Co.",
            role: user?.role || "Partner",
            avatar: user?.profileImage || "",
          };
    const payload = {
      title,
      slug: slug || `article-${Date.now()}`,
      category,
      summary,
      featuredImage,
      newsSource: showStatutory ? newsSource : "",
      sourceUrl: showStatutory ? sourceUrl.trim() : "",
      newsDate: showStatutory ? newsDate : "",
      firmTake: showStatutory ? firmTake : "",
      keyImplications: showStatutory ? keyImplications : [],
      content,
      tags: tagsArray,
      status,
      publishAt: new Date(publishAtDate).toISOString(),
      author: {
        name: chosenMember.name || "KASM & Co.",
        role: chosenMember.role || "Partner",
        initials: getAuthorInitials(chosenMember.name),
        avatar: chosenMember.avatar || "",
      },
      readTimeMinutes: estimatedReadTime,
      featured,
      isDailyTake,
    };
    try {
      if (isEditMode && id)
        await updateInsight.mutateAsync({ id, updates: payload });
      else await createInsight.mutateAsync(payload);
      navigate("/admin/insights");
    } catch (err) {
      setError(err?.message || "Failed to save insight publication");
    }
  };

  const activeAuthor =
    selectedAuthorId === "__legacy__" && legacyAuthor
      ? legacyAuthor
      : firmMembers.find((member) => member.id === selectedAuthorId) || null;

  const statusOptions = [
    ...(canPublish ? [{ label: "Published", value: "Published" }] : []),
    { label: "Draft (Internal Submission)", value: "Draft" },
    ...(canPublish ? [{ label: "Scheduled", value: "Scheduled" }] : []),
  ];
  const submitLabel = isEditMode
    ? "Update Article"
    : canPublish
      ? "Save & Publish Insight"
      : "Save Draft for Review";

  if (isEditMode && insightQuery.isLoading) return <EditorSkeleton />;

  return (
    <KasmStack
      spacing={2}
      component="form"
      onSubmit={handleSave}
      sx={{ pb: 8, maxWidth: 1024, mx: "auto", width: "100%" }}
    >
      <KasmBox>
        <KasmTypography variant="caption" color="text.secondary">
          <KasmBox
            component={Link}
            to="/admin/insights"
            sx={{
              color: "inherit",
              textDecoration: "none",
              "&:hover": { color: "primary.main" },
            }}
          >
            Insights
          </KasmBox>
          {" / "}
          {isEditMode ? "Edit Publication" : "Create New"}
        </KasmTypography>
        <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>
          {isEditMode
            ? "Edit Financial Article"
            : "Draft New Statutory Analysis"}
        </KasmTypography>
      </KasmBox>

      {error && <KasmAlert severity="error">{error}</KasmAlert>}

      <KasmSectionCard title="Article Identification">
        <KasmStack spacing={2}>
          <KasmGrid container spacing={2}>
            <KasmGrid size={{ xs: 12, sm: 8 }}>
              <KasmInput
                id="editor-title"
                name="title"
                label="Article Title"
                fullWidth
                value={title}
                onChange={handleTitleChange}
                placeholder="e.g. Navigating the 2026 GST Reform: What Every CFO Needs to Know"
                required
              />
            </KasmGrid>
            <KasmGrid size={{ xs: 12, sm: 4 }}>
              <KasmDropdownInput
                id="editor-category"
                name="category"
                label="Category"
                size="small"
                placeholder="Select a category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                options={InsightCategories.map((value) => ({
                  label: value,
                  value,
                }))}
              />
            </KasmGrid>
          </KasmGrid>
          <KasmInput
            id="editor-summary"
            name="summary"
            label="Executive Summary / Abstract"
            multiline
            rows={2}
            fullWidth
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="Brief 2-3 sentence overview highlighting the financial impact..."
          />
        </KasmStack>
      </KasmSectionCard>

      <KasmSectionCard
        title={
          <KasmStack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", color: "primary.main" }}
          >
            <KasmIcon name="image" size={18} />
            <KasmTypography
              component="h2"
              sx={{ fontSize: 18, fontWeight: 800, color: "text.primary" }}
            >
              Featured Cover Image
            </KasmTypography>
          </KasmStack>
        }
        subtitle="Required — select a cover image from the Media Library."
        headerActions={
          <KasmStack direction="row" spacing={1}>
            <KasmButton
              size="small"
              variant="outlined"
              type="button"
              onClick={() => setMediaPickerOpen(true)}
              startIcon={<KasmIcon name="image" size={16} />}
            >
              {featuredImage ? "Change Image" : "Choose from Media Library"}
            </KasmButton>
            {featuredImage && (
              <KasmButton
                size="small"
                variant="text"
                color="error"
                type="button"
                onClick={() => setFeaturedImage("")}
              >
                Remove
              </KasmButton>
            )}
          </KasmStack>
        }
      >
        <KasmStack spacing={2}>
          {featuredImage ? (
            <KasmStack spacing={1}>
              <KasmBox
                sx={{
                  width: "100%",
                  height: 196,
                  borderRadius: 0.5,
                  overflow: "hidden",
                  border: 1,
                  borderColor: "divider",
                  position: "relative",
                  bgcolor: "action.hover",
                }}
              >
                <KasmBox
                  component="img"
                  src={featuredImage}
                  alt={selectedAsset?.title || "Cover Preview"}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <KasmTypography
                  sx={{
                    position: "absolute",
                    bottom: 8,
                    right: 8,
                    bgcolor: "rgba(19,27,46,0.8)",
                    color: "common.white",
                    fontSize: 10,
                    fontFamily: "monospace",
                    px: 1,
                    py: 0.25,
                    borderRadius: 0.5,
                  }}
                >
                  {selectedAsset?.title || "Selected Cover"}
                </KasmTypography>
              </KasmBox>
            </KasmStack>
          ) : (
            <KasmBox
              sx={{
                p: 3,
                borderRadius: 0.5,
                border: "1px dashed",
                borderColor: "divider",
                textAlign: "center",
                bgcolor: "background.default",
              }}
            >
              <KasmTypography variant="body2" color="text.secondary">
                No cover image selected. Pick an asset uploaded in the Media
                Library.
              </KasmTypography>
            </KasmBox>
          )}
        </KasmStack>
      </KasmSectionCard>

      <KasmModal
        open={mediaPickerOpen}
        handleClose={() => setMediaPickerOpen(false)}
        title="Select from Media Library"
        secondaryHeader="Choose an uploaded asset for this insight's cover image."
        maxWidth="md"
        dialogContent={
          <KasmGrid size={{ xs: 12 }}>
            <KasmBox sx={{ py: 1 }}>
              {mediaQuery.isPending ? (
                <KasmTypography variant="body2" color="text.secondary">
                  Loading media library...
                </KasmTypography>
              ) : mediaAssets.length === 0 ? (
                <KasmNoDataPresent
                  title="No media assets yet"
                  message="Upload images in the Media Library first, then select them here."
                  variant="iconWithText"
                  height="auto"
                >
                  <KasmBox sx={{ mt: 1.5 }}>
                    <KasmButton
                      variant="contained"
                      size="small"
                      component={Link}
                      to="/admin/media"
                    >
                      Go to Media Library
                    </KasmButton>
                  </KasmBox>
                </KasmNoDataPresent>
              ) : (
                <KasmGrid container spacing={2}>
                  {mediaAssets.map((asset) => {
                    const isSelected = featuredImage === asset.url;
                    return (
                      <KasmGrid key={asset.id} size={{ xs: 12, sm: 6, md: 4 }}>
                        <KasmBox
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setFeaturedImage(asset.url);
                            setMediaPickerOpen(false);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setFeaturedImage(asset.url);
                              setMediaPickerOpen(false);
                            }
                          }}
                          sx={{
                            border: 2,
                            borderColor: isSelected
                              ? "primary.main"
                              : "divider",
                            borderRadius: 0.5,
                            overflow: "hidden",
                            cursor: "pointer",
                            bgcolor: "background.paper",
                            "&:hover": { borderColor: "primary.main" },
                          }}
                        >
                          <KasmBox
                            sx={{
                              aspectRatio: "16 / 10",
                              bgcolor: "action.hover",
                              overflow: "hidden",
                            }}
                          >
                            <KasmBox
                              component="img"
                              src={asset.url}
                              alt={asset.title}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                              }}
                            />
                          </KasmBox>
                          <KasmBox sx={{ p: 1.25 }}>
                            <KasmTypography
                              variant="caption"
                              sx={{
                                fontWeight: 700,
                                display: "-webkit-box",
                                WebkitLineClamp: 1,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {asset.title}
                            </KasmTypography>
                          </KasmBox>
                        </KasmBox>
                      </KasmGrid>
                    );
                  })}
                </KasmGrid>
              )}
            </KasmBox>
          </KasmGrid>
        }
        actions={
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" component={Link} to="/admin/media">
              Manage Media Library
            </KasmButton>
            <KasmButton
              variant="outlined"
              onClick={() => setMediaPickerOpen(false)}
            >
              Close
            </KasmButton>
          </KasmStack>
        }
      />

      <KasmSectionCard title="Full Editorial Body Content">
        <KasmInput
          id="editor-content-body"
          name="content"
          multiline
          rows={10}
          fullWidth
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write the full financial analysis, statutory breakdown, section references..."
          required
        />
      </KasmSectionCard>

      <KasmSectionCard
        title="Statutory Context, Firm Take & Key Implications"
        subtitle="Optional — enable when citing a circular, ruling, partner commentary, or leadership action points."
        headerActions={
          <KasmInputToggleSwitch
            id="editor-show-statutory"
            name="showStatutory"
            label={showStatutory ? "Included" : "Add optional section"}
            value={showStatutory}
            onChange={setShowStatutory}
          />
        }
      >
        {showStatutory ? (
          <KasmStack spacing={2.5}>
            <KasmGrid container spacing={2}>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput
                  id="editor-news-source"
                  name="newsSource"
                  label="Regulatory Source / Notification"
                  size="small"
                  fullWidth
                  value={newsSource}
                  onChange={(event) => setNewsSource(event.target.value)}
                  placeholder="e.g. CBIC Notification No. 12/2026"
                />
              </KasmGrid>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput
                  id="editor-news-date"
                  name="newsDate"
                  label="Notification / Circular Date"
                  size="small"
                  fullWidth
                  value={newsDate}
                  onChange={(event) => setNewsDate(event.target.value)}
                  placeholder="e.g. October 24, 2026"
                />
              </KasmGrid>
              <KasmGrid size={{ xs: 12 }}>
                <KasmInput
                  id="editor-source-url"
                  name="sourceUrl"
                  type="url"
                  label="Official Reference Link (URL)"
                  size="small"
                  fullWidth
                  value={sourceUrl}
                  onChange={(event) => setSourceUrl(event.target.value)}
                  placeholder="https://cbic-gst.gov.in/..."
                />
              </KasmGrid>
            </KasmGrid>
            <KasmInput
              id="editor-firm-take"
              name="firmTake"
              label="KASM & Co. Strategic Firm Take (Partner Commentary)"
              multiline
              rows={3}
              fullWidth
              value={firmTake}
              onChange={(event) => setFirmTake(event.target.value)}
              placeholder="The firm's expert perspective, recommendation, and operational stance..."
            />

            <KasmStack spacing={1.5}>
              <KasmTypography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Key Implications for Leadership
              </KasmTypography>
              {keyImplications.length > 0 && (
                <KasmStack spacing={1}>
                  {keyImplications.map((implication, index) => (
                    <KasmBox
                      key={`${implication}-${index}`}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        p: 1,
                        borderRadius: 0.5,
                        border: 1,
                        borderColor: "divider",
                        bgcolor: "background.default",
                      }}
                    >
                      <KasmStack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center", minWidth: 0 }}
                      >
                        <KasmBox
                          sx={{
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            bgcolor: "secondary.light",
                            color: "primary.main",
                            fontSize: 10,
                            fontWeight: 800,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {index + 1}
                        </KasmBox>
                        <KasmTypography variant="caption">
                          {implication}
                        </KasmTypography>
                      </KasmStack>
                      <KasmIconButton
                        size="small"
                        aria-label="Remove implication"
                        onClick={() => handleRemoveImplication(index)}
                      >
                        <KasmIcon name="trash-2" size={16} />
                      </KasmIconButton>
                    </KasmBox>
                  ))}
                </KasmStack>
              )}
              <KasmStack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{ alignItems: { sm: "flex-end" } }}
              >
                <KasmBox sx={{ flex: 1, width: "100%" }}>
                  <KasmInput
                    id="editor-new-implication"
                    name="newImplication"
                    label="Add New Implication / Action Point"
                    size="small"
                    fullWidth
                    value={newImplicationInput}
                    onChange={(event) => setNewImplicationInput(event.target.value)}
                    placeholder="e.g. Conduct vendor ITC rating assessment before Q3 closes"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddImplication();
                      }
                    }}
                  />
                </KasmBox>
                <KasmButton
                  size="small"
                  variant="outlined"
                  type="button"
                  onClick={handleAddImplication}
                  sx={{ flexShrink: 0 }}
                >
                  Add Point
                </KasmButton>
              </KasmStack>
            </KasmStack>
          </KasmStack>
        ) : (
          <KasmTypography variant="caption" color="text.secondary">
            Skipped for general articles. Toggle on above to attach a statutory source, partner commentary, or leadership action points.
          </KasmTypography>
        )}
      </KasmSectionCard>

      <KasmSectionCard
        title="Publishing & Metadata"
        subtitle={`Estimated read time: ~${estimatedReadTime} min (${wordCount} words)`}
      >
        <KasmStack spacing={2}>
          <KasmGrid container spacing={2}>
            <KasmGrid size={{ xs: 12, sm: 4 }}>
              <KasmDropdownInput
                id="editor-author"
                name="author"
                label="Published By"
                size="small"
                placeholder="Select firm member"
                value={selectedAuthorId}
                onChange={(event) => setSelectedAuthorId(event.target.value)}
                options={[
                  ...(legacyAuthor
                    ? [
                        {
                          label: `${legacyAuthor.name} (${legacyAuthor.role || "Author"})`,
                          value: "__legacy__",
                        },
                      ]
                    : []),
                  ...firmMembers.map((member) => ({
                    label: `${member.name} (${member.role})`,
                    value: member.id,
                  })),
                ]}
              />
            </KasmGrid>
            <KasmGrid size={{ xs: 12, sm: 4 }}>
              <KasmDropdownInput
                id="editor-status"
                name="status"
                label="Status"
                size="small"
                placeholder="Select status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                options={statusOptions}
                helperText={
                  !canPublish
                    ? "Associate role requires Partner review to Publish."
                    : undefined
                }
              />
            </KasmGrid>
            <KasmGrid size={{ xs: 12, sm: 4 }}>
              <KasmInput
                id="editor-publish-date"
                name="publishAt"
                type="date"
                label="Publish Date"
                size="small"
                fullWidth
                placeholder="YYYY-MM-DD"
                value={publishAtDate}
                onChange={(event) => setPublishAtDate(event.target.value)}
              />
            </KasmGrid>
          </KasmGrid>
          {activeAuthor && (
            <KasmStack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              {activeAuthor.avatar ? (
                <KasmBox
                  component="img"
                  src={activeAuthor.avatar}
                  alt={activeAuthor.name}
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: 1,
                    borderColor: "divider",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <KasmBox
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "secondary.light",
                    color: "primary.main",
                    fontSize: 12,
                    fontWeight: 800,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {getAuthorInitials(activeAuthor.name)}
                </KasmBox>
              )}
              <KasmBox sx={{ minWidth: 0 }}>
                <KasmTypography variant="caption" sx={{ fontWeight: 700, display: "block" }}>
                  {activeAuthor.name}
                </KasmTypography>
                <KasmTypography sx={{ fontSize: 11, color: "text.secondary", display: "block" }}>
                  {activeAuthor.role || "Firm Member"} • Public byline preview
                </KasmTypography>
              </KasmBox>
            </KasmStack>
          )}
          <KasmInput
            id="editor-tags"
            name="tags"
            label="Tags (Comma separated)"
            size="small"
            fullWidth
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
            placeholder="GST, Rule 88C, CFO Advisory, Tax"
          />
          <KasmStack
            direction="row"
            spacing={2}
            sx={{ flexWrap: "wrap", pt: 1 }}
          >
            <KasmInputToggleSwitch
              id="editor-featured"
              name="featured"
              label="Featured on Insights Hub Hero"
              value={featured}
              onChange={setFeatured}
            />
            <KasmInputToggleSwitch
              id="editor-daily-take"
              name="isDailyTake"
              label="Display in Daily Takes Feed"
              value={isDailyTake}
              onChange={setIsDailyTake}
            />
          </KasmStack>
        </KasmStack>
      </KasmSectionCard>

      <KasmStack
        direction="row"
        spacing={1}
        sx={{ justifyContent: "flex-end" }}
      >
        <KasmButton
          variant="outlined"
          type="button"
          onClick={() => navigate("/admin/insights")}
        >
          Cancel
        </KasmButton>
        <KasmButton
          type="submit"
          variant="contained"
          loading={loading}
          disabled={loading}
        >
          {submitLabel}
        </KasmButton>
      </KasmStack>
    </KasmStack>
  );
};
