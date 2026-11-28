import React from 'react'
import { Collapse } from 'antd'
import { FormattedMessage } from 'react-intl'
import styled from 'styled-components'

import { FILE_FORMAT_GROUPS, formatLabel } from '@/api/userFiles'

const Formats = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.35rem 1rem;
  margin: 0;
  font-size: 0.875rem;

  dt {
    color: rgba(87, 94, 117, 0.85);
  }

  dd {
    margin: 0;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 0 0;

    dd {
      margin-bottom: 0.5rem;
    }
  }
`

/** Which files may be uploaded, by kind; folded so the upload area stays short. */
const FileFormats = () => (
  <Collapse
    ghost
    size='small'
    items={[
      {
        key: 'formats',
        label: <FormattedMessage id='my_files.formats_title' />,
        children: (
          <Formats data-testid='file-formats'>
            {FILE_FORMAT_GROUPS.map(group => (
              <React.Fragment key={group.id}>
                <dt>
                  <FormattedMessage id={`my_files.format_group.${group.id}`} />
                </dt>
                <dd>{group.extensions.map(formatLabel).join(', ')}</dd>
              </React.Fragment>
            ))}
          </Formats>
        ),
      },
    ]}
  />
)

export default FileFormats
