import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "@workspace/ui/lib/utils";

function HoverCard({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />;
}

function HoverCardTrigger({
  delay = 0,
  closeDelay = 300,
  ...props
}: PopoverPrimitive.Trigger.Props) {
  return (
    <PopoverPrimitive.Trigger
      closeDelay={closeDelay}
      delay={delay}
      openOnHover
      {...props}
    />
  );
}

function HoverCardContent({
  align = "start",
  side = "right",
  sideOffset = 4,
  className,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "align" | "side" | "sideOffset">) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        className="z-60"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          className={cn(
            "w-48 rounded-md border bg-popover p-2 text-popover-foreground shadow-md",
            className
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export { HoverCard, HoverCardContent, HoverCardTrigger };
