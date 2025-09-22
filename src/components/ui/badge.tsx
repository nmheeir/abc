import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/libs/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        animated: [
          // base
          'relative overflow-hidden rounded-full cursor-pointer font-medium transition-colors',
          // pseudo gradient
          'before:absolute before:inset-0 before:bg-gradient-to-r before:from-blue-500 before:to-purple-500 before:transition-transform before:duration-500 before:z-0',
          // default state
          'before:-translate-x-full hover:before:translate-x-0 hover:text-white',
          'md:hover:before:translate-x-0 md:hover:text-white',
        ].join( ' ' ),
      },
      selected: {
        true: 'font-semibold text-white before:translate-x-0',
        false: '',
      },
    },
    defaultVariants: {
      variant: "default",
      selected: false,
    },
  }
)

function Badge ( {
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean } ) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn( badgeVariants( { variant } ), className )}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
