// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import PropTypes from 'prop-types';
import { ReactComponent as NoDataFoundIcon } from '../assets/icons/search-x.svg';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';

const DEFAULT_HEIGHT = '300px';

const KasmNoDataPresent = ({
  message = 'No data found.',
  title = '',
  Icon = NoDataFoundIcon,
  variant = 'text',
  height = DEFAULT_HEIGHT,
  children,
}) => {
  const showIcon = variant === 'iconWithText';
  const hasTitle = Boolean(title);

  return (
    <KasmBox
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        gap: showIcon || hasTitle || children ? 1 : 0,
        color: 'primary.main',
        minHeight: height,
        width: '100%',
        py: 2,
      }}
    >
      {showIcon && <Icon aria-hidden="true" focusable="false" width={40} height={40} />}
      {hasTitle && (
        <KasmTypography
          variant="h4"
          sx={{
            maxWidth: 600,
            color: 'text.primary',
            textAlign: 'center',
            fontWeight: 700,
          }}
        >
          {title}
        </KasmTypography>
      )}
      <KasmTypography
        variant="subtitle1"
        sx={{
          maxWidth: 600,
          color: hasTitle ? 'text.secondary' : 'text.primary',
          textAlign: 'center',
        }}
      >
        {message}
      </KasmTypography>
      {children}
    </KasmBox>
  );
};

KasmNoDataPresent.propTypes = {
  message: PropTypes.node,
  title: PropTypes.node,
  Icon: PropTypes.elementType,
  variant: PropTypes.oneOf(['text', 'iconWithText']),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  children: PropTypes.node,
};

export default KasmNoDataPresent;
