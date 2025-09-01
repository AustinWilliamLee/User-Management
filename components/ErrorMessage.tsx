import { useFormContext } from 'react-hook-form';

interface ErrorMessageProps {
  name: string;
}

const ErrorMessage = ({ name }: ErrorMessageProps) => {
  const {
    formState: { errors },
  } = useFormContext();

  const error = errors[name]?.message;

  if (!error) return null;

  return (
    <div className="p-error">
      <p className='p-inline-message-error text-sm py-2'>{String(error)}</p>
    </div>
  );
};

export default ErrorMessage;