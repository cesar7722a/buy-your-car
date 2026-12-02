import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { pt } from "date-fns/locale"
import { cn } from "cn"
import { Button } from "~/components/ui/button"
import { Calendar } from "~/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { formatDate } from "~/lib/format"

export interface DatePickerProps {
  date?: Date
  onSelect?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  minDate?: Date
  className?: string
}

export function DatePicker({
  date,
  onSelect,
  placeholder = "Seleccione uma data",
  disabled = false,
  minDate,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start text-left font-normal",
              !date && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <CalendarIcon className="mr-2 size-4" />
        {date ? formatDate(date) : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={pt}
          selected={date}
          disabled={minDate ? { before: minDate } : undefined}
          onSelect={(newDate) => {
            onSelect?.(newDate)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
