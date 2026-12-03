// KasmMenus.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
/**
 * KasmMenus — action / context / 3-dot menus.
 *
 * Item shape (prefer Solytics-style fields):
 * {
 *   id, label?, content?, icon?, color?, description?, selected?,
 *   tooltip?, onClick?, isItemDisabled?, isItemVisible?, divider?, subMenus?
 * }
 *
 * `label` is the preferred text API. `content` remains supported for JSX rows
 * (e.g. Navbar services menu).
 */

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  isValidElement,
} from 'react';
import PropTypes from 'prop-types';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Fade from '@mui/material/Fade';

import { ReactComponent as RightArrowIcon } from '../assets/RightArrowIcon.svg';
import { ReactComponent as CheckIcon } from '../assets/icons/check.svg';

import KasmPopper from './KasmPopper';
import KasmBox from './KasmBox';
import KasmTooltip from './KasmTooltip';
import KasmTypography from './KasmTypography';
import KasmDivider from './KasmDivider';

const DEFAULT_ITEM_COLOR = 'text.primary';
const ITEM_ICON_SIZE = 16;
const ITEM_SX_BY_VARIANT = { menu: undefined, context: { py: '6px' } };
const CLOSE_DELAY_MS = 80;

export const PANEL_SX = { minWidth: 180, maxWidth: 320, maxHeight: '70vh' };
export const POPPER_SX = { zIndex: (theme) => theme.zIndex.modal + 1 };

export const getPopperModifiers = (fallbackPlacements) => [
  { name: 'flip', options: { fallbackPlacements } },
  {
    name: 'preventOverflow',
    options: { boundary: 'viewport', padding: 8, altAxis: true },
  },
];

function renderIcon(icon) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  const Icon = icon;
  return (
    <Icon
      width={ITEM_ICON_SIZE}
      height={ITEM_ICON_SIZE}
      style={{ flexShrink: 0 }}
    />
  );
}

function ItemContent({ item }) {
  const {
    label,
    content,
    icon: Icon,
    color = DEFAULT_ITEM_COLOR,
    description,
    selected,
  } = item;

  if (isValidElement(content)) {
    return (
      <KasmBox sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', color }}>
        {selected !== undefined && (
          <KasmBox sx={{ width: ITEM_ICON_SIZE, height: ITEM_ICON_SIZE, flexShrink: 0 }}>
            {selected && <CheckIcon width={ITEM_ICON_SIZE} height={ITEM_ICON_SIZE} />}
          </KasmBox>
        )}
        {renderIcon(Icon)}
        {content}
      </KasmBox>
    );
  }

  const text = label ?? content;

  return (
    <KasmBox sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1, color }}>
      {selected !== undefined && (
        <KasmBox sx={{ width: ITEM_ICON_SIZE, height: ITEM_ICON_SIZE, flexShrink: 0 }}>
          {selected && <CheckIcon width={ITEM_ICON_SIZE} height={ITEM_ICON_SIZE} />}
        </KasmBox>
      )}
      {renderIcon(Icon)}
      <KasmBox sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
        <KasmTypography variant="body1" sx={{ color: 'inherit' }}>
          {text}
        </KasmTypography>
        {description && (
          <KasmTypography variant="caption" color="text.secondary">
            {description}
          </KasmTypography>
        )}
      </KasmBox>
    </KasmBox>
  );
}

const LeafMenuItem = React.forwardRef(
  ({ item, onMenuClose, variant, ...props }, ref) => {
    const handleKeyDown = (e) => {
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        e.target === e.currentTarget
      ) {
        const interactive = e.currentTarget.querySelector(
          'input, button, a, [role="switch"], [role="checkbox"]'
        );
        if (interactive) {
          e.preventDefault();
          e.stopPropagation();
          interactive.click();
          return;
        }
      }
      props.onKeyDown?.(e);
    };

    const handleClick = (e) => {
      props.onClick?.(e);
      item.onClick?.(e);

      const isInteractive = e.target.closest(
        'input, button, textarea, select, a, [role="switch"], [role="checkbox"]'
      );
      if (!isInteractive) {
        onMenuClose(e, 'itemClick');
      }
    };

    const menuItem = (
      <MenuItem
        ref={ref}
        id={item.id}
        disabled={item.isItemDisabled}
        sx={ITEM_SX_BY_VARIANT[variant]}
        {...props}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <ItemContent item={item} />
      </MenuItem>
    );

    return item.tooltip ? (
      <KasmTooltip title={item.tooltip}>
        <span>{menuItem}</span>
      </KasmTooltip>
    ) : (
      menuItem
    );
  }
);
LeafMenuItem.displayName = 'LeafMenuItem';

const NestedMenuItem = React.forwardRef(
  ({ item, menuOpen, onMenuClose, elevation, variant, ...props }, ref) => {
    const [subOpen, setSubOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const triggerRef = useRef(null);
    const subMenuRef = useRef(null);
    const closeTimer = useRef(null);
    const subMenuId = `${item.id}-submenu`;

    const handleTriggerRef = useCallback(
      (node) => {
        triggerRef.current = node;
        setAnchorEl(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const openSub = useCallback((fromKeyboard = false) => {
      clearTimeout(closeTimer.current);
      setSubOpen(true);
      if (fromKeyboard) {
        setTimeout(() => {
          const firstItem = subMenuRef.current?.querySelector(
            '[role="menuitem"]:not([aria-disabled="true"])'
          );
          firstItem?.focus();
        }, 0);
      }
    }, []);

    const closeSub = useCallback(() => setSubOpen(false), []);

    const scheduleClose = useCallback(() => {
      closeTimer.current = setTimeout(closeSub, CLOSE_DELAY_MS);
    }, [closeSub]);

    const cancelScheduledClose = useCallback(() => {
      clearTimeout(closeTimer.current);
    }, []);

    useEffect(
      () => () => {
        clearTimeout(closeTimer.current);
      },
      []
    );

    const [prevMenuOpen, setPrevMenuOpen] = useState(menuOpen);
    if (menuOpen !== prevMenuOpen) {
      setPrevMenuOpen(menuOpen);
      if (!menuOpen) setSubOpen(false);
    }

    return (
      <>
        <MenuItem
          ref={handleTriggerRef}
          id={item.id}
          disabled={item.isItemDisabled}
          aria-haspopup="menu"
          aria-expanded={subOpen}
          aria-controls={subOpen ? subMenuId : undefined}
          {...props}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            ...ITEM_SX_BY_VARIANT[variant],
          }}
          onMouseEnter={(e) => {
            props.onMouseEnter?.(e);
            if (!item.isItemDisabled) openSub(false);
          }}
          onMouseLeave={(e) => {
            props.onMouseLeave?.(e);
            if (subMenuRef.current?.contains(e.relatedTarget)) return;
            scheduleClose();
          }}
          onClick={(e) => {
            props.onClick?.(e);
            if (!item.isItemDisabled) openSub(false);
          }}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (item.isItemDisabled) return;
            if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              openSub(true);
            }
          }}
        >
          <ItemContent item={item} />
          <RightArrowIcon
            style={{
              flexShrink: 0,
              marginLeft: 8,
              width: 16,
              height: 16,
            }}
          />
        </MenuItem>

        <KasmPopper
          open={subOpen}
          anchorEl={anchorEl}
          placement="right-start"
          transition
          slotProps={{ transition: { timeout: { enter: 50, exit: 0 } } }}
          sx={POPPER_SX}
          modifiers={getPopperModifiers([
            'left-start',
            'right-end',
            'left-end',
          ])}
        >
          <MenuList
            ref={subMenuRef}
            id={subMenuId}
            dense
            role="menu"
            aria-labelledby={item.id}
            onMouseEnter={cancelScheduledClose}
            onMouseLeave={(e) => {
              if (triggerRef.current?.contains(e.relatedTarget)) return;
              scheduleClose();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                if (e.nativeEvent.__kasmArrowLeftHandled) return;
                e.nativeEvent.__kasmArrowLeftHandled = true;
                e.stopPropagation();
                closeSub();
                triggerRef.current?.focus();
              }
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.stopPropagation();
              }
            }}
            sx={{
              bgcolor: 'background.paper',
              minWidth: 160,
              boxShadow: (theme) => theme.shadows[elevation || 3],
              borderRadius: 1,
              outline: 0,
            }}
          >
            {renderMenuItems(
              item.subMenus,
              menuOpen,
              onMenuClose,
              elevation,
              variant
            )}
          </MenuList>
        </KasmPopper>
      </>
    );
  }
);
NestedMenuItem.displayName = 'NestedMenuItem';

export function renderMenuItems(items, menuOpen, onMenuClose, elevation, variant) {
  if (!items?.length) return null;

  return items.flatMap((item) => {
    if (item.isItemVisible === false) return [];

    const node = item.subMenus?.length ? (
      <NestedMenuItem
        key={item.id}
        item={item}
        menuOpen={menuOpen}
        onMenuClose={onMenuClose}
        elevation={elevation}
        variant={variant}
      />
    ) : (
      <LeafMenuItem
        key={item.id}
        item={item}
        onMenuClose={onMenuClose}
        variant={variant}
      />
    );

    if (item.divider) {
      return [node, <KasmDivider key={`${item.id}--divider`} />];
    }
    return [node];
  });
}

function KasmMenus({
  id,
  items,
  anchorEl,
  open,
  onClose,
  elevation = 3,
  anchorReference,
  anchorPosition,
  anchorOrigin,
  transformOrigin,
  paperSx,
}) {
  return (
    <Menu
      id={id}
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      elevation={elevation}
      {...(anchorReference && { anchorReference })}
      {...(anchorPosition && { anchorPosition })}
      {...(anchorOrigin && { anchorOrigin })}
      {...(transformOrigin && { transformOrigin })}
      slots={{ transition: Fade }}
      slotProps={{ paper: { sx: { ...PANEL_SX, ...paperSx } } }}
    >
      {renderMenuItems(items, open, onClose, elevation, 'menu')}
    </Menu>
  );
}

const itemShape = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string,
  content: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  icon: PropTypes.oneOfType([PropTypes.elementType, PropTypes.element]),
  color: PropTypes.string,
  description: PropTypes.string,
  selected: PropTypes.bool,
  tooltip: PropTypes.string,
  onClick: PropTypes.func,
  isItemDisabled: PropTypes.bool,
  isItemVisible: PropTypes.bool,
  divider: PropTypes.bool,
};
itemShape.subMenus = PropTypes.arrayOf(PropTypes.shape(itemShape));

KasmMenus.propTypes = {
  id: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape(itemShape)).isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  elevation: PropTypes.number,
  anchorReference: PropTypes.oneOf(['anchorEl', 'anchorPosition', 'none']),
  anchorPosition: PropTypes.shape({
    top: PropTypes.number.isRequired,
    left: PropTypes.number.isRequired,
  }),
  anchorOrigin: PropTypes.shape({
    vertical: PropTypes.oneOf(['top', 'center', 'bottom']),
    horizontal: PropTypes.oneOf(['left', 'center', 'right']),
  }),
  transformOrigin: PropTypes.shape({
    vertical: PropTypes.oneOf(['top', 'center', 'bottom']),
    horizontal: PropTypes.oneOf(['left', 'center', 'right']),
  }),
  paperSx: PropTypes.shape({}),
};

export default KasmMenus;
