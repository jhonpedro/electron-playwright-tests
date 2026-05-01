interface ToastProps {
  message: string;
}

export const Toast = ({ message }: ToastProps): JSX.Element => (
  <div className="toast" role="status" aria-live="polite" data-testid="toast">
    {message}
  </div>
);
