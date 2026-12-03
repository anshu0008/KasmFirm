// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import PropTypes from 'prop-types';
import { ListItem, ListItemButton } from '@mui/material';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';

const ITEM_GAP = 0.5;
const ITEM_PADDING = 1;
const ICON_LABEL_GAP = 1;
const HEADER_HEIGHT = 64;

/**
 * KasmSidebar — portal navigation shell (Solytics structure, KASM portal tone).
 *
 * menuItems: [{ label?, items: [{ id, label, icon, onClick, disabled?, endIcon? }] }]
 */
function KasmSidebar({
  menuItems = [],
  activeItemId,
  header,
  footer,
  width = 280,
  collapsed = false,
  ariaLabel = 'Main navigation',
  tone = 'portal',
}) {
  const isPortal = tone === 'portal';

  const getActiveStyles = (isActive) => {
    if (isPortal) {
      return {
        backgroundColor: isActive ? 'primary.main' : 'transparent',
        color: isActive ? 'common.white' : 'rgba(255,255,255,0.72)',
        '&:hover': {
          backgroundColor: isActive ? 'primary.dark' : 'rgba(255,255,255,0.06)',
        },
      };
    }
    return {
      backgroundColor: (theme) =>
        isActive
          ? theme.palette.selection?.main || theme.palette.blue?.[10] || theme.palette.action.selected
          : 'transparent',
      color: (theme) =>
        isActive ? theme.palette.primary.main : theme.palette.text.primary,
      '&:hover': {
        backgroundColor: (theme) =>
          isActive
            ? theme.palette.selection?.main || theme.palette.action.selected
            : theme.palette.action.hover,
      },
    };
  };

  return (
    <KasmBox
      component="nav"
      role="navigation"
      aria-label={ariaLabel}
      sx={{
        width: collapsed ? 64 : width,
        height: '100%',
        bgcolor: isPortal ? '#131b2e' : 'background.default',
        color: isPortal ? 'common.white' : 'text.primary',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRight: (theme) =>
          isPortal
            ? '1px solid rgba(255,255,255,0.08)'
            : `1px solid ${theme.palette.divider}`,
        transition: 'width 0.3s ease',
      }}
    >
      {header ? (
        <KasmBox
          sx={{
            flexShrink: 0,
            height: HEADER_HEIGHT,
            minHeight: HEADER_HEIGHT,
            maxHeight: HEADER_HEIGHT,
            px: 2.5,
            display: 'flex',
            alignItems: 'center',
            borderBottom: isPortal
              ? '1px solid rgba(255,255,255,0.12)'
              : 1,
            borderColor: isPortal ? undefined : 'divider',
            boxSizing: 'border-box',
          }}
        >
          {header}
        </KasmBox>
      ) : null}

      <KasmBox
        component="ul"
        role="menu"
        aria-label="Navigation menu"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: ITEM_GAP,
          flexGrow: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          listStyle: 'none',
          m: 0,
          p: 0,
          py: 1.5,
        }}
      >
        {menuItems.map((section, sectionIndex) => (
          <KasmBox
            component="li"
            key={section.id || section.label || `section-${sectionIndex}`}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: ITEM_GAP,
              width: '100%',
              px: 1.5,
            }}
          >
            {!collapsed && section.label ? (
              <KasmBox
                component="h2"
                sx={{
                  px: 0.5,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  m: 0,
                }}
              >
                <KasmTypography
                  component="span"
                  variant="caption"
                  sx={{
                    color: isPortal ? 'rgba(255,255,255,0.45)' : 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    fontSize: 11,
                  }}
                >
                  {section.label}
                </KasmTypography>
              </KasmBox>
            ) : null}

            {section.items?.map((item) => {
              const isActive = activeItemId === item.id;
              const Icon = item.icon;

              return (
                <ListItem key={item.id} disablePadding sx={{ width: '100%', mb: 0.5 }}>
                  <ListItemButton
                    onClick={item.onClick}
                    disabled={item.disabled}
                    role="menuitem"
                    aria-label={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    tabIndex={item.disabled ? -1 : 0}
                    title={collapsed ? item.label : undefined}
                    sx={{
                      minHeight: 40,
                      height: 40,
                      p: ITEM_PADDING,
                      borderRadius: '6px',
                      gap: collapsed ? 0 : ICON_LABEL_GAP,
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      ...getActiveStyles(isActive),
                      '&.Mui-disabled': { opacity: 0.5 },
                      '&:focus-visible': {
                        outline: (theme) => `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: '2px',
                      },
                    }}
                  >
                    {Icon ? (
                      <KasmBox
                        component="span"
                        aria-hidden="true"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          color: 'inherit',
                          '& svg': { width: 16, height: 16 },
                        }}
                      >
                        {React.isValidElement(Icon) ? Icon : <Icon />}
                      </KasmBox>
                    ) : null}

                    {!collapsed && (
                      <KasmTypography
                        sx={{
                          color: 'inherit',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          flexGrow: 1,
                          textAlign: 'left',
                          fontSize: 14,
                          fontWeight: isActive ? 700 : 600,
                        }}
                      >
                        {item.label}
                      </KasmTypography>
                    )}

                    {!collapsed && item.endIcon ? (
                      <KasmBox
                        component="span"
                        aria-hidden="true"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          flexShrink: 0,
                          color: 'inherit',
                        }}
                      >
                        {item.endIcon}
                      </KasmBox>
                    ) : null}
                  </ListItemButton>
                </ListItem>
              );
            })}
          </KasmBox>
        ))}
      </KasmBox>

      {footer ? (
        <KasmBox
          sx={{
            flexShrink: 0,
            p: 2,
            borderTop: isPortal
              ? '1px solid rgba(255,255,255,0.08)'
              : 1,
            borderColor: isPortal ? undefined : 'divider',
            minWidth: 0,
          }}
        >
          {footer}
        </KasmBox>
      ) : null}
    </KasmBox>
  );
}

KasmSidebar.propTypes = {
  menuItems: PropTypes.arrayOf(PropTypes.shape({})),
  activeItemId: PropTypes.string,
  header: PropTypes.node,
  footer: PropTypes.node,
  width: PropTypes.number,
  collapsed: PropTypes.bool,
  ariaLabel: PropTypes.string,
  tone: PropTypes.oneOf(['portal', 'default']),
};

export const KASM_SIDEBAR_HEADER_HEIGHT = HEADER_HEIGHT;
export default KasmSidebar;
