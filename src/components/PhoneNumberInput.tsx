
'use client';

import React from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { cn } from '@/lib/utils';
import { useFormField } from './ui/form';
import { useI18n } from '@/context/I18nContext';

interface PhoneNumberInputProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const PhoneNumberInput = React.forwardRef<HTMLInputElement, PhoneNumberInputProps>(
  ({ value, onChange, disabled }, ref) => {
    const { error } = useFormField();
    const { t } = useI18n();

    return (
      <div className={cn("phone-input-container", error && '!border-destructive')}>
        <PhoneInput
          value={value}
          onChange={onChange}
          disabled={disabled}
          enableAreaCodes={false}
          disableCountryCode={false}
          enableTerritories={false}
          placeholder={t('Account.profile.phonePlaceholder')}
          inputProps={{
            ref: ref,
            name: 'phone',
          }}
          inputClass="form-control"
          containerClass="w-full"
          buttonClass="flag-dropdown"
          dropdownClass="!bg-popover !text-popover-foreground !shadow-md !top-10"
          searchClass="!bg-transparent !text-popover-foreground !border-b !border-border focus:!border-ring !mx-2 !w-auto"
        />
      </div>
    );
  }
);

PhoneNumberInput.displayName = 'PhoneNumberInput';

export default PhoneNumberInput;
