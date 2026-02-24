import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface ConfirmDialogProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
  cancelButtonClass?: string;
  isDarkMode?: boolean;
}

export function ConfirmDialog({
  open,
  isOpen,
  onOpenChange,
  onClose,
  onConfirm,
  title,
  description,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  confirmButtonClass,
  cancelButtonClass,
  isDarkMode = true
}: ConfirmDialogProps) {
  const isDialogOpen = open ?? isOpen ?? false;
  const handleOpenChange = onOpenChange ?? ((open: boolean) => !open && onClose?.());
  
  return (
    <AlertDialog open={isDialogOpen} onOpenChange={handleOpenChange}>
      <AlertDialogContent className={`rounded-xl ${
        isDarkMode 
          ? 'bg-[#1a2332] border-[#2a3544] text-white' 
          : 'bg-white border-[#e5e7eb] text-[#1a1a1a]'
      }`}>
        <AlertDialogHeader>
          <AlertDialogTitle className={`text-xl ${
            isDarkMode ? 'text-white' : 'text-[#1a1a1a]'
          }`}>
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className={
            isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
          }>
            {description || message}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={() => handleOpenChange(false)}
            className={cancelButtonClass || `rounded-lg ${
              isDarkMode 
                ? 'bg-[#0f1621] border-[#2a3544] text-[#c9d1d9] hover:bg-[#1f2937] hover:text-white' 
                : 'bg-white border-[#d1d5db] text-[#1a1a1a] hover:bg-[#f6f8fa]'
            }`}
          >
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={confirmButtonClass || "bg-[#da3633] hover:bg-[#b62324] text-white rounded-lg"}
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}