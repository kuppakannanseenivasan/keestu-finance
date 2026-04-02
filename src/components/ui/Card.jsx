function Card({ className = '', children, ...rest }) {
  return (
    <section
      {...rest}
      className={`fade-up rounded-[26px] border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_24px_60px_-34px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_30px_64px_-32px_rgba(76,29,149,0.25)] ${className}`}
    >
      {children}
    </section>
  );
}

export default Card;
