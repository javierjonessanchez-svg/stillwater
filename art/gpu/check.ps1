# What this PC can do. Reads only, changes nothing.
Get-CimInstance Win32_VideoController | Select-Object Name, DriverVersion | Format-List
if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) { nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv }
"Memory GB: " + [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB)
Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{n='FreeGB';e={[math]::Round($_.Free/1GB)}} | Format-Table
"blender","git","python" | ForEach-Object { "$_ : " + [bool](Get-Command $_ -ErrorAction SilentlyContinue) }
