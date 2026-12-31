# Lumens CaptureVision

Controls Lumens CaptureVision media processors: LC100 and LC200.

Lumens has a more detailed document that also lists the actions for each model. Look for "Companion" on their [download page](https://www.mylumens.com/en/Download).

## Configuration

- **Address**: the IP address or hostname of the media processor.
- **Port**: 5080 by default.

## Actions

Not every model supports all of them.

- **System**: Power Mode (standby or wake up), Power Off, Backup to USB
- **Recording and streaming**: Start Record, Stop Record, Stream Control, Snapshot
- **Audio**: volume (0 to 125), mute and type of the inputs and outputs, XLR Input Mode, XLR Power Mode
- **Picture**: Video Source ID, Layout, Background, Overlay, Scene, Macro
- **Camera**: Preset Recall, Save Preset, Move, Zoom. Cameras keep moving until you send **Stop**, which the presets do when you release the button.

There are no feedbacks or variables.
