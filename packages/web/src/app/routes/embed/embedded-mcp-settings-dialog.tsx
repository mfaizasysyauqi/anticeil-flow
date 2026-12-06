import {
  ActivepiecesClientEventName,
  ActivepiecesClientMcpSettingsDialogClosed,
  ActivepiecesClientShowMcpIframe,
} from '@anticeil/embed-sdk';
import { t } from 'i18next';
import { useEffect, useState } from 'react';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { DIALOG_SIZES } from '@/hooks/use-responsive';
import { parentWindow } from '@/lib/dom-utils';
import { cn } from '@/lib/utils';

import { McpServerSettings } from '../../components/project-settings/mcp-server';

const postMessageToParent = (
  event:
    | ActivepiecesClientShowMcpIframe
    | ActivepiecesClientMcpSettingsDialogClosed,
) => {
  parentWindow.postMessage(event, '*');
};

export const EmbeddedMcpSettingsDialog = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(true);

  useEffect(() => {
    postMessageToParent({
      type: ActivepiecesClientEventName.CLIENT_SHOW_MCP_IFRAME,
      data: {},
    });
    document.body.style.background = 'transparent';
  }, []);

  const closeDialog = () => {
    setIsDialogOpen(false);
    postMessageToParent({
      type: ActivepiecesClientEventName.CLIENT_MCP_SETTINGS_DIALOG_CLOSED,
      data: {},
    });
  };

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeDialog();
        }
      }}
    >
      <DialogContent
        showOverlay={false}
        onInteractOutside={(e) => e.preventDefault()}
        className={cn(DIALOG_SIZES.wide, 'max-h-[85svh] overflow-y-auto')}
      >
        <DialogTitle className="sr-only">{t('MCP Settings')}</DialogTitle>
        <McpServerSettings />
      </DialogContent>
    </Dialog>
  );
};
