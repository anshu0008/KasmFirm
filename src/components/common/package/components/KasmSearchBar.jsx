// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import { InputAdornment } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import debounce from '../utils/debounce';
import { ReactComponent as CloseIcon } from '../assets/CloseIcon.svg';
import { ReactComponent as SearchIcon } from '../assets/SearchIcon.svg';

import KasmInput from './KasmInput';
import KasmIconButton from './KasmIconButton';
import KasmButton from './KasmButton';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';
import useGlobalLoader from '../hooks/useGlobalLoader';
import { ReactComponent as LucideSearchIcon } from '../assets/icons/search.svg';

const KasmSearchBar = (props) => {
  const {
    id,
    name,
    size,
    fullWidth,
    placeholder,
    value: controlledValue,
    onChange,
    onSearchBtn,
    searchButtonLabel = 'Search',
    iconPosition = 'start',
    ariaDescription,
    styleVariant,
    width,
    disabled,
    endIcon,
    debounceMs = 300,
  } = props;
  const ariaLabel = props['aria-label'];

  const generatedId = useId();
  const descriptionId = id ?? generatedId;

  // Block typing/paste while a global API call is in flight.
  const { isLoading } = useGlobalLoader();
  const blockEvent = useCallback(
    (e) => {
      if (isLoading) e?.preventDefault();
    },
    [isLoading]
  );

  const [value, setValue] = useState(controlledValue || '');

  useEffect(() => {
    if (controlledValue !== value) {
      setValue(controlledValue || '');
    }
  }, [controlledValue]);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Debounced dispatch of onChange. When debounceMs is 0 the parent owns the
  // debounce, so we dispatch synchronously to avoid double-debouncing.
  const debouncedRef = useRef();
  useEffect(() => {
    if (!debounceMs) {
      debouncedRef.current = undefined;
      return undefined;
    }
    debouncedRef.current = debounce((e) => {
      onChangeRef.current?.(e);
    }, debounceMs);
    return () => {
      if (debouncedRef.current) debouncedRef.current.cancel();
    };
  }, [debounceMs]);

  const handleSearchClick = useCallback(() => {
    onSearchBtn?.(value);
  }, [value, onSearchBtn]);

  // Removed stray line that caused syntax and ref errors
  const handleClear = useCallback(() => {
    setValue('');
    const syntheticEvent = { target: { value: '', name } };
    if (debouncedRef.current) debouncedRef.current.cancel();
    onChangeRef.current?.(syntheticEvent);
  }, [name]);

  const handleChange = useCallback((e) => {
    // Reject a leading space here so the local value never runs ahead of a
    // consumer that rejects it (search queries never start with a space).
    if (e.target.value.startsWith(' ')) return;
    setValue(e.target.value);
    if (debouncedRef.current) {
      debouncedRef.current(e);
    } else {
      onChangeRef.current?.(e);
    }
  }, []);

  const startAdornment =
    iconPosition === 'start' ? (
      <InputAdornment position="start">
        <SearchIcon fontSize="small" />
      </InputAdornment>
    ) : null;

  const endAdornment = (
    <KasmBox
      sx={{ mr: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
    >
      {endIcon}
      {value && (
        <KasmIconButton
          aria-label="Clear search"
          size="small"
          onClick={handleClear}
          disableRipple
        >
          <CloseIcon width={20} height={20} />
        </KasmIconButton>
      )}
      {iconPosition === 'end' && (
        <InputAdornment position="end">
          <SearchIcon />
        </InputAdornment>
      )}
      {onSearchBtn && (
        <InputAdornment position="end">
          <KasmButton
            startIcon={<LucideSearchIcon width={16} height={16} />}
            onClick={handleSearchClick}
            size={size || 'medium'}
            variant="contained"
            disabled={!value}
          >
            {searchButtonLabel}
          </KasmButton>
        </InputAdornment>
      )}
    </KasmBox>
  );

  if (!name || !onChange) return null;

  return (
    <KasmBox role="search">
      {ariaDescription && (
        <KasmBox sx={visuallyHidden} id={descriptionId} component="div">
          <KasmTypography variant="body1">
            {ariaDescription}
          </KasmTypography>
        </KasmBox>
      )}

      <KasmInput
        id={id}
        name={name}
        size={size}
        fullWidth={fullWidth}
        width={width}
        disabled={disabled}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={blockEvent}
        startAdornment={startAdornment}
        endAdornment={endAdornment}
        placeholder={placeholder ?? 'Search'}
        styleVariant={styleVariant}
        slotProps={{
          htmlInput: {
            'aria-label': ariaLabel || undefined,
            'aria-describedby': ariaDescription ? descriptionId : undefined,
            onPaste: blockEvent,
          },
        }}
      />
    </KasmBox>
  );
};

export default KasmSearchBar;
