import { t } from 'i18next';

import { FullLogo } from '@/components/custom/full-logo';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ThirdPartyLogin } from '@/features/authentication/components/third-party-logins';

type LoginModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Single unified DRY login modal used across the entire application (action gates & /sign-in).
 */
export const LoginModal = ({ open, onOpenChange }: LoginModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        overlayClassName="auth-overlay"
        className="anticeil-auth auth-dialog sm:max-w-[425px] p-6 sm:p-7 gap-5 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center gap-2 pt-1">
          <FullLogo className="h-8 mb-1" />
          <DialogTitle className="text-xl font-bold tracking-tight text-[var(--auth-card-foreground)]">
            {t('Welcome to Anticeil')}
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--auth-muted-foreground)] leading-normal max-w-[280px]">
            {t(
              'Automate anything. Bring your own API key from Plus plan and above.',
            )}
          </DialogDescription>
        </div>

        <ThirdPartyLogin
          isSignUp={false}
          onSamlClick={() => {}}
          hideSaml={true}
        />

        <div className="pt-2 text-center border-t border-[var(--auth-border)]">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="auth-guest-link text-xs font-medium transition-colors hover:underline cursor-pointer"
          >
            {t('Or explore templates as Guest (Read-Only) →')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
