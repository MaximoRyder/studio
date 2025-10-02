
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
    // Determine initial state only once
    const getInitialState = () => {
      if (value) {
        // Prioritize finding an exact match based on country code for shared dial codes
        const foundCountry = countryCodes.find(c => value.startsWith(c.dial_code) && c.dial_code.length > 1);
        if (foundCountry) {
          return {
            code: foundCountry.code,
            number: value.substring(foundCountry.dial_code.length),
          };
        }
      }
      // Default to US
      return { code: 'US', number: value ? value.replace('+1', '') : '' };
    };

    const [selectedCountryCode, setSelectedCountryCode] = React.useState(getInitialState().code);
    const [phoneNumber, setPhoneNumber] = React.useState(getInitialState().number);

    const handleCountryChange = (newCountryCode: string) => {
      setSelectedCountryCode(newCountryCode);
      const country = countryCodes.find(c => c.code === newCountryCode);
      if (onChange && country) {
        onChange(`${country.dial_code}${phoneNumber}`);
      }
    };

    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newPhoneNumber = e.target.value.replace(/\D/g, ''); // Allow only digits
      setPhoneNumber(newPhoneNumber);
      const country = countryCodes.find(c => c.code === selectedCountryCode);
      if (onChange && country) {
        onChange(`${country.dial_code}${newPhoneNumber}`);
      }
    };
    
    const selectedCountry = React.useMemo(() => {
        return countryCodes.find(c => c.code === selectedCountryCode);
    }, [selectedCountryCode]);

    return (
      <div className={cn('flex items-center', className)}>
        <Select value={selectedCountryCode} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-auto rounded-r-none">
            <SelectValue asChild>
                <div className="flex items-center gap-2">
                    <span>{selectedCountry?.flag}</span>
                    <span className="hidden sm:inline">{selectedCountry?.code}</span>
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
        <div className="relative flex-grow">
             <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {selectedCountry?.dial_code}
            </span>
            <Input
              type="tel"
              value={phoneNumber}
              onChange={handlePhoneNumberChange}
              className="rounded-l-none pl-10 sm:pl-12"
              ref={ref}
              {...props}
            />
        </div>
      </div>
    );
  }
);
PhoneNumberInput.displayName = 'PhoneNumberInput';

export default PhoneNumberInput;



