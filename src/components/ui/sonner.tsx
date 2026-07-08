import { useTheme } from "next-themes"
import { Toaster as Sonner, toast as sonnerToast } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

const isGameplayShellVisible = () =>
  typeof document !== "undefined" &&
  document.querySelector(".gameplay-shell") !== null

const toast = ((...args: Parameters<typeof sonnerToast>) => {
  if (isGameplayShellVisible()) {
    sonnerToast.dismiss()
    return "suppressed-gameplay-toast"
  }

  return sonnerToast(...args)
}) as typeof sonnerToast

Object.assign(toast, sonnerToast)

export { Toaster, toast }
