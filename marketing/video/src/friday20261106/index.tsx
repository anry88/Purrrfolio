import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {PostcatExpedition, ThumbnailQuestion, ThumbnailMailbox} from './PostcatExpedition';

const Root: React.FC = () => <>
  <Composition id="PostcatExpedition20261106" component={PostcatExpedition} durationInFrames={750} fps={30} width={1080} height={1920} />
  <Composition id="PostcatThumbnailQuestion" component={ThumbnailQuestion} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PostcatThumbnailMailbox" component={ThumbnailMailbox} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
registerRoot(Root);
