'use client';

import type { Brand } from '@/api/schemas/brand/brand.schema';
import { useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { toast } from 'sonner';
import { useDeleteBrand } from '@/api/brand/use-delete';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

export function RowActionDelete({ item }: { item: Brand }) {
  const [open, setOpen] = React.useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useDeleteBrand({
    onError: (context) => {
      // if (context?.previousData) {
      //   queryClient.setQueryData(['brands'], context.previousData);
      // }
      toast.error(context.response?.data.message[0]);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
    },

    onSuccess: () => {
      setOpen(false);
      toast.success('Delete brand success');
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate({ id: item.id });
  };

  return (
    <>
      {/* <DropdownMenuSeparator /> */}
      {/* TODO: Check role */}
      <DropdownMenuItem
        className="text-red-600 focus:text-red-600"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        Xóa
      </DropdownMenuItem>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bạn có chắc chắn?</DialogTitle>
            <DialogDescription>
              Hành động này không thể hoàn tác. Danh mục
              {' '}
              <span className="font-semibold">{item.name}</span>
              {' '}
              sẽ bị xóa vĩnh viễn.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Đang xóa...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </>
  );
}
