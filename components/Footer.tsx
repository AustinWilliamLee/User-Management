const Footer = () => {
  return (
    <div className='absolute bottom-0 py-3 left-0 right-0 flex justify-center items-center bg-secondary text-white z-0 text-sm'>
      <p>&copy; {process.env.NEXT_PUBLIC_FOOTER_NAME} </p>
    </div>
  );
};

export default Footer;
