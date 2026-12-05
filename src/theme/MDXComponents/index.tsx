import React, {type ComponentProps, type ReactNode} from 'react';
import MDXComponents from '@theme-original/MDXComponents';

function MDXTable(props: ComponentProps<'table'>): ReactNode {
  return (
    <div className="znn-table-scroll">
      <table {...props} />
    </div>
  );
}

export default {
  ...MDXComponents,
  table: MDXTable,
};
