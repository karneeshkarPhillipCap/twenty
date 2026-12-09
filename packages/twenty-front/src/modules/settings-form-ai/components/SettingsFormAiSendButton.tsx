import { useLingui } from '@lingui/react/macro';
import { IconButton } from 'twenty-ui/components/input';
import { IconArrowUp } from 'twenty-ui/icon';
import { ProgressRing } from 'twenty-ui/primitives/feedback';
import { themeCssVariables } from 'twenty-ui/theme';

type SettingsFormAiSendButtonProps = {
  isRunning: boolean;
  onSend: () => void;
  onStop: () => void;
};

export const SettingsFormAiSendButton = ({
  isRunning,
  onSend,
  onStop,
}: SettingsFormAiSendButtonProps) => {
  const { t } = useLingui();

  if (isRunning) {
    return (
      <IconButton
        variant="solid"
        color="accent"
        shape="round"
        size="sm"
        aria-label={t`Stop response`}
        aria-busy
        onClick={onStop}
      >
        <ProgressRing
          size="sm"
          value={null}
          barColor={themeCssVariables.font.color.onAccent}
          aria-hidden
        />
      </IconButton>
    );
  }

  return (
    <IconButton
      variant="solid"
      color="accent"
      shape="round"
      size="sm"
      aria-label={t`Send message`}
      onClick={onSend}
    >
      <IconArrowUp />
    </IconButton>
  );
};
