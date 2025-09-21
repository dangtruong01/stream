import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';

import Stack from '@/components/common/Stack';
import { StatusModal } from '@/components/common/StatusModal';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { OrderService } from '@/services/orders';
import { selectProfile } from '@/store/profileSlice';

export const CancelOrderCell = ({ id }: { id: string }) => {
  const [openCancel, setOpenCancel] = useState<boolean>(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    message: '',
  });
  const queryClient = useQueryClient();
  const { profile } = useSelector(selectProfile);

  const {
    mutate: cancelOrder,
    isPending,
    isSuccess,
    isError,
  } = useMutation({
    mutationFn: () => OrderService.cancelOrder(id),
    onSuccess: () => {
      setModalState({
        isOpen: true,
        message: 'Cancel order successfully',
      });
      queryClient.refetchQueries({
        queryKey: ['getActivity', profile?.id],
      });
    },
    onError: () => {
      setModalState({
        isOpen: true,
        message: 'Failed to cancel the order',
      });
    },
  });

  const handleCancelOrder = () => {
    setModalState((prev) => ({ ...prev, isLoading: true }));
    cancelOrder();
    setOpenCancel(false);
  };
  const getTitle = (
    isPendingTitle: boolean,
    isSuccessTitle: boolean,
  ): string => {
    if (isPendingTitle) {
      return 'Cancelling Order';
    }
    if (isSuccessTitle) {
      return 'Order Cancelled';
    }
    return 'Error';
  };
  return (
    <Stack className="flex items-end text-left gap-1 w-full">
      <Dialog open={openCancel} onOpenChange={setOpenCancel}>
        <DialogTrigger asChild>
          <Trash size={12} className="text-text-a100" />
        </DialogTrigger>
        <DialogContent hideCloseButton>
          <DialogHeader>
            <DialogTitle>Cancel your order</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this order?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="terriary" size="lg">
                Cancel
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleCancelOrder}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <StatusModal
        open={modalState.isOpen}
        onOpenChange={() =>
          setModalState({
            isOpen: false,
            message: '',
          })
        }
        isLoading={isPending}
        isSuccess={isSuccess}
        isError={isError}
        title={getTitle(isPending, isSuccess)}
        message={modalState.message}
      />
    </Stack>
  );
};
