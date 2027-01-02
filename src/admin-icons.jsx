import React from 'react';
import paths from 'embedded:icons';

// Only build-time SVG markup from the pinned Phosphor package.
const glyph=name=>function Glyph({size=18}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
  dangerouslySetInnerHTML={{__html:paths[name]}}/>;
};
export const BriefcaseBusiness=glyph('BriefcaseBusiness');
export const Check=glyph('Check');
export const ChevronDown=glyph('ChevronDown');
export const ChevronUp=glyph('ChevronUp');
export const Copy=glyph('Copy');
export const Crop=glyph('Crop');
export const Eye=glyph('Eye');
export const EyeOff=glyph('EyeOff');
export const GripVertical=glyph('GripVertical');
export const Image=glyph('Image');
export const ImagePlus=glyph('ImagePlus');
export const Images=glyph('Images');
export const LayoutTemplate=glyph('LayoutTemplate');
export const MapPinned=glyph('MapPinned');
export const MessageCircleQuestion=glyph('MessageCircleQuestion');
export const Newspaper=glyph('Newspaper');
export const Pencil=glyph('Pencil');
export const Phone=glyph('Phone');
export const Plus=glyph('Plus');
export const Save=glyph('Save');
export const Search=glyph('Search');
export const Settings2=glyph('Settings2');
export const TableProperties=glyph('TableProperties');
export const Trash2=glyph('Trash2');
export const Undo2=glyph('Undo2');
export const UserRound=glyph('UserRound');
export const X=glyph('X');
