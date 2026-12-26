export default function StatCard({ label, value, unit }) {
    return (
        <div className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-white px-6 py-[22px]">
            <p className="text-sm text-serif font-medium text-[#496099]">{label}</p>

            <p className="text-[40px] text-serif font-bold leading-none text-[#030351]">
                {value}
                <span className="text-lg"> {unit} </span>
            </p>
        </div>
    );
}