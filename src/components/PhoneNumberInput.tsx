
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
    const [selectedCountryCode, setSelectedCountryCode] = React.useState('US');
    const [phoneNumber, setPhoneNumber] = React.useState('');

    const selectedCountry = React.useMemo(() => {
        return countryCodes.find(c => c.code === selectedCountryCode);
    }, [selectedCountryCode]);


    React.useEffect(() => {
        if (value) {
            const foundCountry = countryCodes.find(c => value.startsWith(c.dial_code) && c.dial_code.length > 1);
            if (foundCountry) {
                setSelectedCountryCode(foundCountry.code);
                setPhoneNumber(value.substring(foundCountry.dial_code.length));
            } else {
                 const defaultCountry = countryCodes.find(c => c.code === "US") || { dial_code: '+1', code: 'US' };
                 setSelectedCountryCode(defaultCountry.code);
                 setPhoneNumber(value.replace(defaultCountry.dial_code, ''));
            }
        } else {
            const defaultCountry = countryCodes.find(c => c.code === "US") || { code: 'US' };
            setSelectedCountryCode(defaultCountry.code);
            setPhoneNumber('');
        }
    }, [value]);

    const handleCountryChange = (newCountryCode: string) => {
      setSelectedCountryCode(newCountryCode);
      const country = countryCodes.find(c => c.code === newCountryCode);
      if (onChange && country) {
        onChange(`${country.dial_code}${phoneNumber}`);
      }
    };

    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newPhoneNumber = e.target.value;
      setPhoneNumber(newPhoneNumber);
      if (onChange && selectedCountry) {
        onChange(`${selectedCountry.dial_code}${newPhoneNumber}`);
      }
    };

    return (
      <div className={cn('flex items-center', className)}>
        <Select value={selectedCountryCode} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-auto rounded-r-none">
            <SelectValue asChild>
                <div className="flex items-center gap-2">
                    <span>{selectedCountry?.flag}</span>
                    <span>{selectedCountry?.code}</span>
                </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {countryCodes.map((country, index) => (
              <SelectItem key={`${country.code}-${index}`} value={country.code}>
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
