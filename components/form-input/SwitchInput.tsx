import { Switch } from "antd";

type SwitchInputProps = {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
};

export default function SwitchInput({ label, description, checked, onChange } : SwitchInputProps) {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-medium text-fg">{label}</span>
                {description && (
                    <span className="text-sm text-muted">{description}</span>
                )}
            </div>

            <Switch checked={checked} onChange={onChange} />
        </div>
    );
}