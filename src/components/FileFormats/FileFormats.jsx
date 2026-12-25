import React, { useState } from 'react'
import { Button, Modal } from 'antd'
import { FormattedMessage } from 'react-intl'
import styled from 'styled-components'

import { FILE_FORMAT_GROUPS, formatLabel } from '@/api/userFiles'

const Formats = styled.dl`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 0.35rem 1rem;
  overflow-wrap: anywhere;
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

// Keep the long list out of the page flow so opening it cannot resize the sidebar.
const FileFormats = () => {
  const [open, setOpen] = useState(false)
  const title = <FormattedMessage id='my_files.formats_title' />
  return (
    <React.Fragment>
      <Button
        type='link'
        aria-haspopup='dialog'
        onClick={() => setOpen(true)}
        style={{ whiteSpace: 'normal', height: 'auto' }}>
        {title}
      </Button>
      <Modal
        styles={{ header: { paddingInlineEnd: 32 } }}
        title={title}
        open={open}
        footer={null}
        onCancel={() => setOpen(false)}>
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
      </Modal>
    </React.Fragment>
  )
}

export default FileFormats
