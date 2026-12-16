import { t } from 'i18next';
import { Monitor, Moon, Palette, Sparkles, Sun } from 'lucide-react';

import { useTheme } from '@/components/providers/theme-provider';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const THEME_OPTIONS = [
  { value: 'dark', label: 'Onyx', Icon: Moon },
  { value: 'darker', label: 'Darker', Icon: Moon },
  { value: 'midnight', label: 'Ash', Icon: Sparkles },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'system', label: 'System', Icon: Monitor },
] as const;

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <Palette className="w-4 h-4" />
        {t('Theme')}
      </Label>
      <Select value={theme} onValueChange={setTheme}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {THEME_OPTIONS.map(({ value, label, Icon }) => (
            <SelectItem key={value} value={value} className="text-sm py-2">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                {t(label)}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
