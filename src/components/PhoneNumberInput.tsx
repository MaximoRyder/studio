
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
      <div className={cn(error && '[&_.form-control]:!border-destructive')}>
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
          inputClass={cn(
            'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
          )}
          containerClass="w-full"
          buttonClass="!border-input !bg-background hover:!bg-muted"
          dropdownClass="!bg-popover !text-popover-foreground !shadow-md !top-10"
          searchClass="!bg-transparent !text-popover-foreground"
        />
      </div>
    );
  }
);

PhoneNumberInput.displayName = 'PhoneNumberInput';

export default PhoneNumberInput;
