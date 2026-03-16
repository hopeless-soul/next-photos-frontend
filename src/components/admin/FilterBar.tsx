'use client';
'use client';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';

interface FilterField {
    key: string;
    label: string;
    type?: string;
    options?: { value: string; label: string }[]; // ← for select fields
}


export function FilterBar({ fields, onSearch }: {
    fields: FilterField[];
    onSearch: (params: Record<string, string>) => void;
}) {
    const [values, setValues] = useState<Record<string, string>>({});

    return (
        <Stack direction="row" spacing={1.5} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
            {fields.map(f => {

                // ── Select field ──
                if (f.type === 'select' && f.options) {
                    return (
                        <FormControl key={f.key} size="small" sx={{ width: 160 }}>
                            <InputLabel>{f.label}</InputLabel>
                            <Select
                                label={f.label}
                                value={values[f.key] ?? ''}
                                onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
                            >
                                <MenuItem value=""><em>Any</em></MenuItem>
                                {f.options.map(o => (
                                    <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    );
                }

                // ── Text / number / date field ──
                return (
                    <TextField
                        key={f.key}
                        label={f.label}
                        size="small"
                        type={f.type ?? 'text'}
                        value={values[f.key] ?? ''}
                        onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
                        sx={{ width: f.type === 'date' ? 160 : 180 }}
                        InputLabelProps={f.type === 'date' ? { shrink: true } : undefined}
                    />
                );
            })}

            <Button variant="outlined" color="inherit" size="small" onClick={() => onSearch(values)}>
                Search
            </Button>
            <Button variant="text" color="inherit" size="small" onClick={() => { setValues({}); onSearch({}); }}>
                Clear
            </Button>
        </Stack>
    );
}
