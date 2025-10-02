'use client';

import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import countryCodes from '@/lib/country-codes.json';

interface PhoneNumberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onChange?: (value: string) => void;
}

const PhoneNumberInput = React.forwardRef<HTMLInputElement, PhoneNumberInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [countryCode, setCountryCode] = React.useState('+1');
    const [phoneNumber, setPhoneNumber] = React.useState('');

    React.useEffect(() => {
        if (value) {
            const foundCountry = countryCodes.find(c => value.startsWith(c.dial_code));
            if (foundCountry) {
                setCountryCode(foundCountry.dial_code);
                setPhoneNumber(value.substring(foundCountry.dial_code.length));
            } else {
                 const defaultCountry = countryCodes.find(c => c.code === "US") || { dial_code: '+1' };
                 setCountryCode(defaultCountry.dial_code);
                 setPhoneNumber(value);
            }
        }
    }, [value]);

    const handleCountryChange = (newCountryCode: string) => {
      setCountryCode(newCountryCode);
      if (onChange) {
        onChange(`${newCountryCode}${phoneNumber}`);
      }
    };

    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newPhoneNumber = e.target.value;
      setPhoneNumber(newPhoneNumber);
      if (onChange) {
        onChange(`${countryCode}${newPhoneNumber}`);
      }
    };

    return (
      <div className={cn('flex items-center', className)}>
        <Select value={countryCode} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-[120px] rounded-r-none">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {countryCodes.map((country) => (
              <SelectItem key={country.code} value={country.dial_code}>
                <div className="flex items-center gap-2">
                    <span>{country.flag}</span>
                    <span>{country.name}</span>
                    <span className="text-muted-foreground">{country.dial_code}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneNumberChange}
          className="rounded-l-none"
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
PhoneNumberInput.displayName = 'PhoneNumberInput';

export default PhoneNumberInput;
