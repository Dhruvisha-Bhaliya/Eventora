import Swal from 'sweetalert2';

const baseOptions = {
  buttonsStyling: false,
  customClass: {
    confirmButton: 'eventora-alert-confirm',
    cancelButton: 'eventora-alert-cancel',
  },
};

export const showSuccessToast = (title) =>
  Swal.fire({
    ...baseOptions,
    icon: 'success',
    title,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });

export const showErrorAlert = (title, text) =>
  Swal.fire({
    ...baseOptions,
    icon: 'error',
    title,
    text,
    confirmButtonText: 'OK',
  });

export const showConfirmDialog = ({
  title,
  text,
  confirmButtonText = 'Yes',
  cancelButtonText = 'Cancel',
}) =>
  Swal.fire({
    ...baseOptions,
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
  }).then((result) => result.isConfirmed);
