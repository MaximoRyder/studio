
"use client"

import * as React from "react"
import { format } from "date-fns"
import { es, pt } from 'date-fns/locale'
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useI18n } from "@/context/I18nContext"
import type { ControllerRenderProps } from "react-hook-form"

interface DatePickerProps {
  field: ControllerRenderProps<any, "birthDate">;
}

const locales = { es, pt };

export function DatePicker({ field }: DatePickerProps) {
  const { t, locale } = useI18n();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !field.value && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {field.value ? format(field.value, "PPP", { locale: locales[locale as keyof typeof locales] }) : <span>{t('Account.profile.birthDatePlaceholder')}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={field.value}
          onSelect={field.onChange}
          captionLayout="dropdown-buttons"
          fromYear={1900}
          toYear={new Date().getFullYear()}
          disabled={(date) =>
            date > new Date() || date < new Date("1900-01-01")
          }
          initialFocus
          locale={locales[locale as keyof typeof locales]}
        />
      </PopoverContent>
    </Popover>
  )
}

    