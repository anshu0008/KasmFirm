// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { ReactComponent as KebabIcon } from '../assets/icons/kebab.svg';
import KasmIconButton from './KasmIconButton';
import KasmMenus from './KasmMenus';

/**
 * Kebab trigger + KasmMenus for table row actions.
 */
function KasmTableRowActions({
  id,
  items = [],
  ariaLabel = 'Row actions',
  iconSize = 16,
  buttonSize = 'small',
  menuProps,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = (event) => {
    event?.stopPropagation?.();
    setAnchorEl(null);
  };

  if (!items.length) return null;

  return (
    <>
      <KasmIconButton
        size={buttonSize}
        aria-label={ariaLabel}
        aria-controls={open ? id : undefined}
        aria-haspopup="menu"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleOpen}
      >
        <KebabIcon width={iconSize} height={iconSize} />
      </KasmIconButton>
      <KasmMenus
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        items={items}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        {...menuProps}
      />
    </>
  );
}

KasmTableRowActions.propTypes = {
  id: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
  ariaLabel: PropTypes.string,
  iconSize: PropTypes.number,
  buttonSize: PropTypes.oneOf(['small', 'medium', 'large']),
  menuProps: PropTypes.shape({}),
};

export default KasmTableRowActions;
