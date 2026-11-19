const renderSimulator = () => {
  if (room.id === 'texto') return (
    <RotateDeviceOverlay systemName="MS-DOS" baseWidth={800}>
      <DosTerminal />
    </RotateDeviceOverlay>
  );
  if (room.id === 'gui') return (
    <RotateDeviceOverlay systemName="Macintosh 1984" baseWidth={512}>
      <MacDesktop />
    </RotateDeviceOverlay>
  );
  if (room.id === 'win95') return (
    <RotateDeviceOverlay systemName="Windows 95" baseWidth={720}>
      <Win95Desktop />
    </RotateDeviceOverlay>
  );
  if (room.id === 'xp') return (
    <RotateDeviceOverlay systemName="Windows XP" baseWidth={800}>
      <XpDesktop />
    </RotateDeviceOverlay>
  );
  if (room.id === 'movil') return <IPhoneSim />;
  if (room.id === 'asistente') return <VoiceAssistant />;
  if (room.id === 'generativa') return <GenAIChat />;
  return null;
};