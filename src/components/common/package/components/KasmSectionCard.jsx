// @ts-nocheck
/* eslint-disable react/prop-types */
/**
 * KasmSectionCard — titled card wrapper for staff-portal page sections.
 *
 * Pure layout: heading, optional subtitle, optional header actions, divider, body.
 * Gap between sibling section cards should be 16px (`spacing={2}` on the parent stack).
 */
import React, { useMemo } from "react";
import KasmBox from "./KasmBox";
import KasmCard from "./KasmCard";
import KasmDivider from "./KasmDivider";
import KasmTypography from "./KasmTypography";

const KasmSectionCard = React.forwardRef(function KasmSectionCard(
  {
    title,
    subtitle = "",
    children,
    mode = "edit",
    maxHeight = "100%",
    minHeight = "0",
    headerActions = null,
    headerAlignTop = false,
    bgcolor,
    gap = 0,
    disableBodyPadding = false,
    sx,
    ...rest
  },
  ref,
) {
  const isEditCreateMode = useMemo(
    () => mode === "edit" || mode === "create",
    [mode],
  );

  const showSubtitle = useMemo(
    () => isEditCreateMode && subtitle,
    [isEditCreateMode, subtitle],
  );

  const header = (title || subtitle || headerActions) && (
    <KasmBox
      sx={{
        px: 1.75,
        py: 1.25,
        minHeight: "56px",
        boxSizing: "border-box",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: headerAlignTop ? "flex-start" : "center",
        columnGap: 1,
        rowGap: 0.5,
      }}
    >
      <KasmTypography component="div" variant="subtitle1" sx={{ minWidth: 0 }}>
        {title}
      </KasmTypography>
      {headerActions ? (
        <KasmBox sx={{ gridColumn: 2, gridRow: 1 }}>{headerActions}</KasmBox>
      ) : null}
      {showSubtitle ? (
        <KasmTypography
          component="div"
          variant="caption"
          color="text.secondary"
          sx={{
            gridColumn: "1 / -1",
            minWidth: 0,
            width: "100%",
            "& .RichEditorOuterBox": { width: "100%", minWidth: 0 },
            "& .ProseMirror > :first-child": { mt: 0 },
            "& .ProseMirror > :last-child": { mb: 0 },
          }}
        >
          {subtitle}
        </KasmTypography>
      ) : null}
    </KasmBox>
  );

  return (
    <KasmCard
      ref={ref}
      variant="outlined"
      width="100%"
      maxHeight={maxHeight}
      minHeight={minHeight}
      bgcolor={bgcolor}
      disableContentPadding
      disableCardHeaderWrapper
      cardHeader={header || undefined}
      scrollableContent
      sx={sx}
      {...rest}
    >
      {header ? <KasmDivider /> : null}
      <KasmBox
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          ...(disableBodyPadding ? { p: 0 } : { p: 2 }),
          display: "flex",
          flexDirection: "column",
          ...(gap ? { gap } : null),
        }}
      >
        {children}
      </KasmBox>
    </KasmCard>
  );
});

KasmSectionCard.displayName = "KasmSectionCard";

export default React.memo(KasmSectionCard);
